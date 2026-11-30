// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` field and registered
// by index.js with `gladys.onSceneAction(key, ...)`. The scene TRIGGER
// (`rate_period_changed`) is fired by the device, see src/devices/ontarioRates.js.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { PLANS, nextChange, ontarioParts, periodOf, priceOf } from './rates.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the current period and price of a plan: the scene author gates the
  // following actions on the outputs (e.g. "run the dishwasher if off-peak").
  async get_current_rate(gladys, { fields, config, now = new Date() }) {
    const plan = Object.values(PLANS).includes(fields.plan) ? fields.plan : PLANS.TOU;
    logger.info(`Scene action get_current_rate <- ${plan}`);
    const period = periodOf(plan, ontarioParts(now));
    const change = nextChange(plan, now);
    return {
      period,
      price: priceOf(plan, period, config),
      next_period: change?.period ?? '',
      minutes_until_change: change ? Math.round((change.at - now) / 60_000) : -1,
    };
  },
};
