import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig keeps user prices and coerces numeric strings', () => {
  const config = normalizeConfig({ tou_on_peak: '21.5', tier_1: 13 });
  assert.equal(config.tou_on_peak, 21.5);
  assert.equal(config.tier_1, 13);
  assert.equal(config.tou_off_peak, DEFAULT_CONFIG.tou_off_peak);
});

test('normalizeConfig falls back to the default for an invalid price', () => {
  const config = normalizeConfig({
    tou_on_peak: 'abc',
    tou_mid_peak: -3,
    tier_2: '',
    ulo_on_peak: null,
  });
  assert.equal(config.tou_on_peak, DEFAULT_CONFIG.tou_on_peak);
  assert.equal(config.tou_mid_peak, DEFAULT_CONFIG.tou_mid_peak);
  assert.equal(config.tier_2, DEFAULT_CONFIG.tier_2);
  assert.equal(config.ulo_on_peak, DEFAULT_CONFIG.ulo_on_peak);
});
