// -----------------------------------------------------------------------------
// Ontario Energy Board (OEB) electricity rate plans, computed locally.
//
// The OEB publishes the prices and the time-of-use schedules: the schedules
// are fixed rules (hour of day, weekday, statutory holiday), so nothing here
// needs the network. Prices change once a year (usually 1 November): they are
// the defaults of the configuration, which the user can edit.
// -----------------------------------------------------------------------------

export const TIME_ZONE = 'America/Toronto';

export const PLANS = { TOU: 'tou', ULO: 'ulo' };

export const PERIODS = {
  OFF_PEAK: 'off_peak',
  MID_PEAK: 'mid_peak',
  ON_PEAK: 'on_peak',
  ULTRA_LOW: 'ultra_low',
  WEEKEND_OFF_PEAK: 'weekend_off_peak',
};

export const DAY_TYPES = { WEEKDAY: 'weekday', WEEKEND: 'weekend', HOLIDAY: 'holiday' };

// Which config key (¢/kWh) prices each period of each plan.
export const PRICE_KEYS = {
  [PLANS.TOU]: {
    [PERIODS.OFF_PEAK]: 'tou_off_peak',
    [PERIODS.MID_PEAK]: 'tou_mid_peak',
    [PERIODS.ON_PEAK]: 'tou_on_peak',
  },
  [PLANS.ULO]: {
    [PERIODS.ULTRA_LOW]: 'ulo_ultra_low',
    [PERIODS.WEEKEND_OFF_PEAK]: 'ulo_weekend_off_peak',
    [PERIODS.MID_PEAK]: 'ulo_mid_peak',
    [PERIODS.ON_PEAK]: 'ulo_on_peak',
  },
};

// Tiered plan: the threshold of the monthly consumption depends on the season.
export const TIER_THRESHOLD_KWH = { winter: 1000, summer: 600 };

const pad = (n) => String(n).padStart(2, '0');
const isoDate = (year, month, day) => `${year}-${pad(month)}-${pad(day)}`;

const formatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  hourCycle: 'h23',
  weekday: 'short',
});
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Wall-clock parts of an instant in Ontario (`weekday`: 0 = Sunday). */
export function ontarioParts(date = new Date()) {
  const parts = Object.fromEntries(formatter.formatToParts(date).map((p) => [p.type, p.value]));
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    weekday: WEEKDAYS.indexOf(parts.weekday),
  };
}

// Day of the week of a calendar date (UTC arithmetic: no time zone involved).
const weekdayOf = (year, month, day) => new Date(Date.UTC(year, month - 1, day)).getUTCDay();

// Nth (1-based) Monday of a month.
function nthMonday(year, month, n) {
  const first = 1 + ((8 - weekdayOf(year, month, 1)) % 7);
  return first + (n - 1) * 7;
}

// Gregorian Easter Sunday (anonymous algorithm) -> { month, day }.
function easter(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { month, day };
}

/**
 * Statutory holidays that count as off-peak all day for the TOU and ULO plans,
 * as `{ 'YYYY-MM-DD': key }`. A holiday falling on a weekend is NOT moved to
 * the following Monday: the OEB lists the actual dates only. The Civic Holiday
 * is not part of the list.
 */
export function ontarioHolidays(year) {
  const { month: em, day: ed } = easter(year);
  const goodFriday = new Date(Date.UTC(year, em - 1, ed - 2));
  // Victoria Day: the Monday before 25 May.
  let victoria = 24;
  while (weekdayOf(year, 5, victoria) !== 1) victoria -= 1;
  return {
    [isoDate(year, 1, 1)]: 'new_years_day',
    [isoDate(year, 2, nthMonday(year, 2, 3))]: 'family_day',
    [isoDate(year, goodFriday.getUTCMonth() + 1, goodFriday.getUTCDate())]: 'good_friday',
    [isoDate(year, 5, victoria)]: 'victoria_day',
    [isoDate(year, 7, 1)]: 'canada_day',
    [isoDate(year, 9, nthMonday(year, 9, 1))]: 'labour_day',
    [isoDate(year, 10, nthMonday(year, 10, 2))]: 'thanksgiving',
    [isoDate(year, 12, 25)]: 'christmas_day',
    [isoDate(year, 12, 26)]: 'boxing_day',
  };
}

/** `weekday`, `weekend` or `holiday` (a holiday wins over a weekend day). */
export function dayType({ year, month, day, weekday }) {
  if (ontarioHolidays(year)[isoDate(year, month, day)]) return DAY_TYPES.HOLIDAY;
  return weekday === 0 || weekday === 6 ? DAY_TYPES.WEEKEND : DAY_TYPES.WEEKDAY;
}

/** Time-of-Use period: off-peak 19-7 and on weekends/holidays, mid 11-17, on 7-11 and 17-19. */
export function touPeriod(parts) {
  if (dayType(parts) !== DAY_TYPES.WEEKDAY) return PERIODS.OFF_PEAK;
  const { hour } = parts;
  if (hour >= 19 || hour < 7) return PERIODS.OFF_PEAK;
  if (hour >= 11 && hour < 17) return PERIODS.MID_PEAK;
  return PERIODS.ON_PEAK;
}

/** Ultra-Low Overnight period: ultra-low 23-7 daily; weekends/holidays off-peak otherwise. */
export function uloPeriod(parts) {
  const { hour } = parts;
  if (hour >= 23 || hour < 7) return PERIODS.ULTRA_LOW;
  if (dayType(parts) !== DAY_TYPES.WEEKDAY) return PERIODS.WEEKEND_OFF_PEAK;
  if (hour >= 16 && hour < 21) return PERIODS.ON_PEAK;
  return PERIODS.MID_PEAK;
}

const PERIOD_OF = { [PLANS.TOU]: touPeriod, [PLANS.ULO]: uloPeriod };

export const periodOf = (plan, parts) => PERIOD_OF[plan](parts);

/** Price in ¢/kWh of a period of a plan, from the configuration. */
export const priceOf = (plan, period, config) => config[PRICE_KEYS[plan][period]];

/** Monthly consumption (kWh) above which the tiered plan switches to tier 2. */
export function tierThreshold({ month }) {
  return month >= 5 && month <= 10 ? TIER_THRESHOLD_KWH.summer : TIER_THRESHOLD_KWH.winter;
}

/**
 * The next instant the period of a plan changes, within the next 8 days, as
 * `{ at: Date, period }` (null if none). Periods change on the hour, and
 * Ontario has no half-hour time zone offset, so hourly steps are exact.
 */
export function nextChange(plan, now = new Date()) {
  const current = periodOf(plan, ontarioParts(now));
  const HOUR = 3_600_000;
  let at = new Date(Math.floor(now.getTime() / HOUR) * HOUR + HOUR);
  for (let i = 0; i < 24 * 8; i += 1, at = new Date(at.getTime() + HOUR)) {
    const period = periodOf(plan, ontarioParts(at));
    if (period !== current) return { at, period };
  }
  return null;
}

/** Everything about "now", in one object (used by the device, scenes, widget). */
export function snapshot(config, now = new Date()) {
  const parts = ontarioParts(now);
  const plans = {};
  for (const plan of Object.values(PLANS)) {
    const period = periodOf(plan, parts);
    plans[plan] = { period, price: priceOf(plan, period, config) };
  }
  return {
    dayType: dayType(parts),
    plans,
    tier: { threshold: tierThreshold(parts), tier1: config.tier_1, tier2: config.tier_2 },
  };
}
