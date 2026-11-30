// -----------------------------------------------------------------------------
// Device registry. Each device lives in its own file and exposes:
//   - key, deviceExternalId(gladys), buildDevice(gladys, config)
//   - startPush(gladys, config) (optional): start the periodic refresh, returns
//     its cleanup function
//   - sceneTriggers (optional): keys of the manifest `scene_triggers` the
//     device fires with `gladys.publishSceneEvent`
// -----------------------------------------------------------------------------

import { ontarioRates } from './ontarioRates.js';

export const DEVICE_BLUEPRINTS = [ontarioRates];

// Every scene trigger key the devices fire: each one must be declared in the
// manifest `scene_triggers` field, or the core answers 404 (see the tests).
export const SCENE_TRIGGER_KEYS = DEVICE_BLUEPRINTS.flatMap((bp) => bp.sceneTriggers ?? []);

/** Build the discovery payload for Gladys (all devices). */
export function buildDiscoveredDevices(gladys, config) {
  return DEVICE_BLUEPRINTS.map((bp) => bp.buildDevice(gladys, config));
}
