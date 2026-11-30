import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { DEVICE_BLUEPRINTS, buildDiscoveredDevices } from '../src/devices/index.js';
import {
  FEATURE,
  ontarioRates,
  RATE_PERIOD_CHANGED_TRIGGER,
  resetPeriods,
} from '../src/devices/ontarioRates.js';
import { normalizeConfig } from '../src/config.js';

const config = normalizeConfig();

test('Gladys accepts the discovery payload', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
});

test('every feature carries the columns Gladys needs to create it', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const feature of device.features) {
      const where = `${device.name} / ${feature.name}`;
      assert.ok(feature.name, `${where}: name`);
      assert.ok(Number.isFinite(feature.min), `${where}: min`);
      assert.ok(Number.isFinite(feature.max), `${where}: max`);
      assert.ok(feature.min <= feature.max, `${where}: min <= max`);
      assert.equal(typeof feature.read_only, 'boolean', `${where}: read_only`);
      assert.equal(typeof feature.has_feedback, 'boolean', `${where}: has_feedback`);
    }
  }
});

test('refresh publishes prices in $/kWh, periods and the day type', async () => {
  resetPeriods();
  const gladys = createFakeGladys();
  await ontarioRates.refresh(gladys, config, new Date('2026-01-14T12:20:00Z'));
  const ids = gladys.externalIds('ontario-rates', 'oeb-ontario');
  const stateOf = (key) =>
    gladys.fake.states.find((s) => s.device_feature_external_id === ids.feature(key));
  assert.equal(stateOf(FEATURE.TOU_PRICE).state, 0.203);
  assert.equal(stateOf(FEATURE.TOU_PERIOD).text, 'on_peak');
  assert.equal(stateOf(FEATURE.ULO_PRICE).state, 0.157);
  assert.equal(stateOf(FEATURE.DAY_TYPE).text, 'weekday');
  assert.equal(gladys.fake.sceneEvents.length, 0, 'the first tick fires nothing');
});

test('a change of period fires rate_period_changed once per plan', async () => {
  resetPeriods();
  const gladys = createFakeGladys();
  await ontarioRates.refresh(gladys, config, new Date('2026-01-14T15:59:00Z')); // 10:59
  await ontarioRates.refresh(gladys, config, new Date('2026-01-14T16:00:00Z')); // 11:00
  const events = gladys.fake.sceneEvents.filter((e) => e.key === RATE_PERIOD_CHANGED_TRIGGER);
  const tou = events.find((e) => e.data.plan === 'tou');
  assert.deepEqual(tou.data, {
    plan: 'tou',
    period: 'mid_peak',
    previous_period: 'on_peak',
    price: config.tou_mid_peak,
  });
  assert.equal(events.filter((e) => e.data.plan === 'ulo').length, 0, 'ULO stays mid-peak');
});
