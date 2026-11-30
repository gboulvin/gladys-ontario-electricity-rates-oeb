// -----------------------------------------------------------------------------
// Dashboard widget: the current period and price of each OEB plan.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { ontarioRates, FEATURE } from './devices/ontarioRates.js';
import { PERIOD_LABELS, PLAN_LABELS } from './i18n.js';
import { PLANS, nextChange, snapshot, tierThreshold, ontarioParts } from './rates.js';

const logger = createLogger({ name: 'widgets' });

export const RATES_STATUS_WIDGET = 'rates_status';

const PERIOD_COLORS = {
  off_peak: WIDGET_COLORS.SUCCESS,
  ultra_low: WIDGET_COLORS.SUCCESS,
  weekend_off_peak: WIDGET_COLORS.SUCCESS,
  mid_peak: WIDGET_COLORS.WARNING,
  on_peak: WIDGET_COLORS.DANGER,
};

const featureId = (gladys, key) =>
  ontarioRates.buildDevice(gladys).features.find((f) => f.external_id.endsWith(key)).external_id;

export const WIDGETS = {
  [RATES_STATUS_WIDGET]: {
    async get(gladys, { config, now = new Date() }) {
      logger.debug(`onWidgetGet <- ${RATES_STATUS_WIDGET}`);
      const { plans } = snapshot(config, now);
      const items = Object.values(PLANS).map((plan) => ({
        label: PLAN_LABELS[plan],
        icon: 'clock',
        value: PERIOD_LABELS[plans[plan].period],
        color: PERIOD_COLORS[plans[plan].period],
      }));
      const change = nextChange(PLANS.TOU, now);
      if (change) {
        items.push({
          label: {
            en: 'Next TOU change',
            fr: 'Prochain changement TOU',
            de: 'Nächster TOU-Wechsel',
            es: 'Próximo cambio TOU',
          },
          icon: 'calendar',
          value: PERIOD_LABELS[change.period],
          color: PERIOD_COLORS[change.period],
        });
      }
      items.push({
        label: {
          en: 'Tier 2 above (kWh/month)',
          fr: 'Palier 2 au-delà (kWh/mois)',
          de: 'Stufe 2 ab (kWh/Monat)',
          es: 'Nivel 2 desde (kWh/mes)',
        },
        icon: 'zap',
        value: String(tierThreshold(ontarioParts(now))),
        color: WIDGET_COLORS.NEUTRAL,
      });
      return {
        // The periods change on the hour; the live tiles need no refresh.
        ttl_seconds: 300,
        components: [
          {
            type: 'value',
            label: { en: 'TOU price', fr: 'Prix TOU', de: 'TOU-Preis', es: 'Precio TOU' },
            icon: 'zap',
            device_feature: featureId(gladys, FEATURE.TOU_PRICE),
          },
          {
            type: 'value',
            label: { en: 'ULO price', fr: 'Prix ULO', de: 'ULO-Preis', es: 'Precio ULO' },
            icon: 'moon',
            device_feature: featureId(gladys, FEATURE.ULO_PRICE),
          },
          { type: 'status', items },
        ],
      };
    },
  },
};

/** Ask the core to re-pull the widgets now (config changed, reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
