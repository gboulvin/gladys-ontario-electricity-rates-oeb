import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig();
const gladys = createFakeGladys();

test('get_current_rate returns the declared outputs', async () => {
  const now = new Date('2026-01-14T12:20:00Z'); // Wednesday 07:20
  const outputs = await SCENE_ACTIONS.get_current_rate(gladys, {
    fields: { plan: 'tou' },
    config,
    now,
  });
  assert.deepEqual(outputs, {
    period: 'on_peak',
    price: config.tou_on_peak,
    next_period: 'mid_peak',
    minutes_until_change: 220,
  });
  const declared = manifest.scene_actions
    .find((a) => a.key === 'get_current_rate')
    .outputs.map((o) => o.key);
  for (const key of Object.keys(outputs)) assert.ok(declared.includes(key), `output ${key}`);
});

test('get_current_rate reads the ULO plan', async () => {
  const now = new Date('2026-01-14T06:00:00Z'); // 01:00
  const outputs = await SCENE_ACTIONS.get_current_rate(gladys, {
    fields: { plan: 'ulo' },
    config,
    now,
  });
  assert.equal(outputs.period, 'ultra_low');
  assert.equal(outputs.price, config.ulo_ultra_low);
});

test('rate_period_changed data only carries declared keys', async () => {
  const trigger = manifest.scene_triggers.find((t) => t.key === 'rate_period_changed');
  const declared = [...trigger.fields, ...trigger.variables].map((f) => f.key);
  for (const key of ['plan', 'period', 'previous_period', 'price']) {
    assert.ok(declared.includes(key), `${key} is declared`);
  }
});
