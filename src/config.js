// -----------------------------------------------------------------------------
// Integration configuration.
//
// The prices (¢/kWh) are those set by the Ontario Energy Board (OEB), which
// revises them about once a year: the user edits them from the Configuration
// screen. This module provides defaults and normalizes the received object.
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest. Prices as set on 1 November 2025.
export const DEFAULT_CONFIG = {
  tou_off_peak: 9.8,
  tou_mid_peak: 15.7,
  tou_on_peak: 20.3,
  ulo_ultra_low: 2.8,
  ulo_weekend_off_peak: 9.8,
  ulo_mid_peak: 15.7,
  ulo_on_peak: 39.1,
  tier_1: 12,
  tier_2: 14.2,
};

/**
 * Merge the user config with the defaults. A price that is not a finite,
 * non-negative number (empty field, text) falls back to its default.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const config = { ...DEFAULT_CONFIG };
  for (const key of Object.keys(DEFAULT_CONFIG)) {
    const value = raw[key] === null || raw[key] === '' ? NaN : Number(raw[key]);
    if (Number.isFinite(value) && value >= 0) config[key] = value;
  }
  return config;
}
