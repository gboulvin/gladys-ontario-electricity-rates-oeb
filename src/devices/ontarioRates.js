// -----------------------------------------------------------------------------
// Device type: ONTARIO RATES
// One virtual device exposing the current price and period of the OEB plans
// (Time-of-Use, Ultra-Low Overnight, Tiered) and the type of the day. The
// values are computed locally, refreshed every minute, and every change of
// period fires the `rate_period_changed` scene trigger.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
} from '@gladysassistant/integration-sdk';
import { PLANS, snapshot } from '../rates.js';

const DEVICE_TYPE = 'ontario-rates';
const logger = createLogger({ name: DEVICE_TYPE });

// There is one OEB per province: this id never changes (external ids are forever).
const PLATFORM_DEVICE_ID = 'oeb-ontario';

// Scene trigger key, as declared in the manifest `scene_triggers` field.
export const RATE_PERIOD_CHANGED_TRIGGER = 'rate_period_changed';

const REFRESH_MS = 60_000;

// Feature keys, kept in one place so discovery and publication agree.
export const FEATURE = {
  TOU_PRICE: 'tou_price',
  TOU_PERIOD: 'tou_period',
  ULO_PRICE: 'ulo_price',
  ULO_PERIOD: 'ulo_period',
  TIER_1_PRICE: 'tier_1_price',
  TIER_2_PRICE: 'tier_2_price',
  DAY_TYPE: 'day_type',
};

const priceFeature = (ids, key, name) => ({
  name,
  external_id: ids.feature(key),
  category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
  type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
  unit: DEVICE_FEATURE_UNITS.DOLLAR,
  min: 0,
  max: 10,
  read_only: true,
  has_feedback: false,
  keep_history: true,
});

const textFeature = (ids, key, name) => ({
  name,
  external_id: ids.feature(key),
  category: DEVICE_FEATURE_CATEGORIES.TEXT,
  type: DEVICE_FEATURE_TYPES.TEXT.TEXT,
  min: 0,
  max: 0,
  read_only: true,
  has_feedback: false,
});

// ¢/kWh -> $/kWh, without float noise.
const toDollars = (cents) => Math.round(cents * 10) / 1000;

// Last period seen per plan, to fire the trigger on a change only.
let lastPeriods = {};

/** Forget the periods seen (a restart of the refresh, and the tests). */
export function resetPeriods() {
  lastPeriods = {};
}

export const ontarioRates = {
  key: DEVICE_TYPE,

  sceneTriggers: [RATE_PERIOD_CHANGED_TRIGGER],

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  buildDevice(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return {
      name: 'Ontario electricity rates',
      external_id: ids.device,
      features: [
        priceFeature(ids, FEATURE.TOU_PRICE, 'TOU price ($/kWh)'),
        textFeature(ids, FEATURE.TOU_PERIOD, 'TOU period'),
        priceFeature(ids, FEATURE.ULO_PRICE, 'Ultra-Low Overnight price ($/kWh)'),
        textFeature(ids, FEATURE.ULO_PERIOD, 'Ultra-Low Overnight period'),
        priceFeature(ids, FEATURE.TIER_1_PRICE, 'Tiered price, tier 1 ($/kWh)'),
        priceFeature(ids, FEATURE.TIER_2_PRICE, 'Tiered price, tier 2 ($/kWh)'),
        textFeature(ids, FEATURE.DAY_TYPE, 'Day type'),
      ],
    };
  },

  /**
   * Publish the current values (changed ones only) and fire the trigger for
   * every plan whose period changed since the previous tick. The first tick
   * after a start only records the period: nothing "happened" yet.
   */
  async refresh(gladys, config, now = new Date()) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    const { dayType, plans, tier } = snapshot(config, now);
    const tou = plans[PLANS.TOU];
    const ulo = plans[PLANS.ULO];
    await gladys.publishChangedStates([
      { device_feature_external_id: ids.feature(FEATURE.TOU_PRICE), state: toDollars(tou.price) },
      { device_feature_external_id: ids.feature(FEATURE.TOU_PERIOD), text: tou.period },
      { device_feature_external_id: ids.feature(FEATURE.ULO_PRICE), state: toDollars(ulo.price) },
      { device_feature_external_id: ids.feature(FEATURE.ULO_PERIOD), text: ulo.period },
      {
        device_feature_external_id: ids.feature(FEATURE.TIER_1_PRICE),
        state: toDollars(tier.tier1),
      },
      {
        device_feature_external_id: ids.feature(FEATURE.TIER_2_PRICE),
        state: toDollars(tier.tier2),
      },
      { device_feature_external_id: ids.feature(FEATURE.DAY_TYPE), text: dayType },
    ]);
    for (const [plan, { period, price }] of Object.entries(plans)) {
      const previous = lastPeriods[plan];
      lastPeriods[plan] = period;
      if (previous !== undefined && previous !== period) {
        logger.info(`${plan}: ${previous} -> ${period}`);
        // Keys not declared in the trigger fields/variables would be dropped.
        await gladys.publishSceneEvent(RATE_PERIOD_CHANGED_TRIGGER, {
          plan,
          period,
          previous_period: previous,
          price,
        });
      }
    }
  },

  startPush(gladys, config) {
    resetPeriods();
    // A refresh that throws (Gladys unreachable) is retried at the next tick.
    const tick = () =>
      this.refresh(gladys, config).catch((err) => logger.error('Refresh failed', err));
    tick();
    const timer = setInterval(tick, REFRESH_MS);
    return () => clearInterval(timer);
  },
};
