import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DAY_TYPES,
  PERIODS,
  PLANS,
  dayType,
  nextChange,
  ontarioHolidays,
  ontarioParts,
  periodOf,
  snapshot,
  tierThreshold,
} from '../src/rates.js';
import { DEFAULT_CONFIG } from '../src/config.js';

// Instants given in UTC; Ontario is UTC-5 in winter (EST) and UTC-4 in summer (EDT).
const at = (iso) => ontarioParts(new Date(iso));

test('ontarioParts converts to Toronto time, daylight saving included', () => {
  assert.deepEqual(at('2026-01-14T12:30:00Z'), {
    year: 2026,
    month: 1,
    day: 14,
    hour: 7,
    weekday: 3,
  });
  assert.equal(at('2026-07-15T12:30:00Z').hour, 8);
  assert.equal(at('2026-01-01T04:59:00Z').year, 2025, "still New Year's Eve in Toronto");
});

test('holidays: fixed and moving dates for 2026', () => {
  const h = ontarioHolidays(2026);
  assert.equal(h['2026-02-16'], 'family_day');
  assert.equal(h['2026-04-03'], 'good_friday');
  assert.equal(h['2026-05-18'], 'victoria_day');
  assert.equal(h['2026-09-07'], 'labour_day');
  assert.equal(h['2026-10-12'], 'thanksgiving');
  assert.equal(h['2026-12-26'], 'boxing_day');
  assert.equal(Object.keys(h).length, 9);
});

test('Victoria Day is the Monday before 25 May, even when 24 May is a Monday', () => {
  assert.equal(ontarioHolidays(2027)['2027-05-24'], 'victoria_day');
  assert.equal(ontarioHolidays(2025)['2025-05-19'], 'victoria_day');
});

test('a holiday on a weekend is not moved; the civic holiday is not one', () => {
  // 2026-12-26 is a Saturday, 2026-08-03 is the civic holiday.
  assert.equal(dayType(at('2026-12-26T17:00:00Z')), DAY_TYPES.HOLIDAY);
  assert.equal(dayType(at('2026-12-28T17:00:00Z')), DAY_TYPES.WEEKDAY);
  assert.equal(dayType(at('2026-08-03T17:00:00Z')), DAY_TYPES.WEEKDAY);
  assert.equal(dayType(at('2026-01-17T17:00:00Z')), DAY_TYPES.WEEKEND);
});

test('TOU periods on a weekday', () => {
  const p = (utc) => periodOf(PLANS.TOU, at(utc));
  assert.equal(p('2026-01-14T11:59:00Z'), PERIODS.OFF_PEAK); // 06:59
  assert.equal(p('2026-01-14T12:00:00Z'), PERIODS.ON_PEAK); // 07:00
  assert.equal(p('2026-01-14T16:00:00Z'), PERIODS.MID_PEAK); // 11:00
  assert.equal(p('2026-01-14T22:00:00Z'), PERIODS.ON_PEAK); // 17:00
  assert.equal(p('2026-01-15T00:00:00Z'), PERIODS.OFF_PEAK); // 19:00
});

test('TOU is off-peak all day on weekends and holidays', () => {
  assert.equal(periodOf(PLANS.TOU, at('2026-01-17T17:00:00Z')), PERIODS.OFF_PEAK);
  assert.equal(periodOf(PLANS.TOU, at('2026-02-16T17:00:00Z')), PERIODS.OFF_PEAK);
});

test('ULO periods on a weekday and on a weekend', () => {
  const p = (utc) => periodOf(PLANS.ULO, at(utc));
  assert.equal(p('2026-01-14T11:00:00Z'), PERIODS.ULTRA_LOW); // 06:00
  assert.equal(p('2026-01-14T12:00:00Z'), PERIODS.MID_PEAK); // 07:00
  assert.equal(p('2026-01-14T21:00:00Z'), PERIODS.ON_PEAK); // 16:00
  assert.equal(p('2026-01-15T02:00:00Z'), PERIODS.MID_PEAK); // 21:00
  assert.equal(p('2026-01-15T04:00:00Z'), PERIODS.ULTRA_LOW); // 23:00
  assert.equal(p('2026-01-17T17:00:00Z'), PERIODS.WEEKEND_OFF_PEAK);
  assert.equal(p('2026-01-18T09:00:00Z'), PERIODS.ULTRA_LOW);
});

test('tier threshold follows the season', () => {
  assert.equal(tierThreshold({ month: 1 }), 1000);
  assert.equal(tierThreshold({ month: 5 }), 600);
  assert.equal(tierThreshold({ month: 10 }), 600);
  assert.equal(tierThreshold({ month: 11 }), 1000);
});

test('nextChange finds the next period boundary', () => {
  const now = new Date('2026-01-14T12:20:00Z'); // 07:20, TOU on-peak until 11:00
  const change = nextChange(PLANS.TOU, now);
  assert.equal(change.period, PERIODS.MID_PEAK);
  assert.equal(change.at.toISOString(), '2026-01-14T16:00:00.000Z');
});

test('snapshot prices the current periods from the config', () => {
  const s = snapshot(DEFAULT_CONFIG, new Date('2026-01-14T12:20:00Z'));
  assert.deepEqual(s.plans.tou, { period: PERIODS.ON_PEAK, price: DEFAULT_CONFIG.tou_on_peak });
  assert.deepEqual(s.plans.ulo, { period: PERIODS.MID_PEAK, price: DEFAULT_CONFIG.ulo_mid_peak });
  assert.equal(s.dayType, DAY_TYPES.WEEKDAY);
});
