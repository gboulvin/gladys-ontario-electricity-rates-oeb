// Texts shown by the code, in the four languages of the integration.

export const PERIOD_LABELS = {
  off_peak: { en: 'Off-peak', fr: 'Heures creuses', de: 'Nebenzeit', es: 'Valle' },
  mid_peak: { en: 'Mid-peak', fr: 'Heures intermédiaires', de: 'Mittlere Zeit', es: 'Intermedia' },
  on_peak: { en: 'On-peak', fr: 'Heures de pointe', de: 'Spitzenzeit', es: 'Punta' },
  ultra_low: {
    en: 'Ultra-low overnight',
    fr: 'Ultra-bas la nuit',
    de: 'Ultraniedrig nachts',
    es: 'Ultra-bajo nocturno',
  },
  weekend_off_peak: {
    en: 'Weekend off-peak',
    fr: 'Creuses de fin de semaine',
    de: 'Wochenend-Nebenzeit',
    es: 'Valle de fin de semana',
  },
};

export const PLAN_LABELS = {
  tou: {
    en: 'Time-of-Use',
    fr: 'Heures de consommation (TOU)',
    de: 'Zeitvariabel (TOU)',
    es: 'Tarifa por horas (TOU)',
  },
  ulo: {
    en: 'Ultra-Low Overnight',
    fr: 'Ultra-bas la nuit (ULO)',
    de: 'Ultraniedrig nachts (ULO)',
    es: 'Ultra-bajo nocturno (ULO)',
  },
};
