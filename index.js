// -----------------------------------------------------------------------------
// Entry point of the Gladys external integration: wires the SDK to the device
// (src/devices/), the scene actions and the dashboard widget. No logic here.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { DEVICE_BLUEPRINTS, buildDiscoveredDevices } from './src/devices/index.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();

// Cleanup functions of the periodic refreshes.
let pushCleanups = [];

function startPushSubscriptions() {
  stopPushSubscriptions();
  pushCleanups = DEVICE_BLUEPRINTS.filter((bp) => typeof bp.startPush === 'function').map((bp) =>
    bp.startPush(gladys, config),
  );
}

function stopPushSubscriptions() {
  for (const cleanup of pushCleanups) {
    try {
      cleanup?.();
    } catch (err) {
      logger.error('Push subscription cleanup failed', err);
    }
  }
  pushCleanups = [];
}

// Discovery: Gladys asks for the list of devices.
gladys.onScanRequest(async () => {
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
});

// Scene actions declared in the manifest.
for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, config }));
}

// Dashboard widgets declared in the manifest.
for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config }));
}

// Configuration updated by the user: the prices change, publish them now.
gladys.onConfigUpdated(async (newConfig) => {
  config = normalizeConfig(newConfig);
  startPushSubscriptions();
  refreshWidgets(gladys);
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
    startPushSubscriptions();
    refreshWidgets(gladys);
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
    await gladys
      .setConnectionStatus(false, {
        en: 'Initialization failed, check the integration logs.',
        fr: "L'initialisation a échoué, consultez les logs de l'intégration.",
        de: 'Initialisierung fehlgeschlagen, siehe die Logs der Integration.',
        es: 'La inicialización falló, consulta los registros de la integración.',
      })
      .catch(() => {});
  }
});

gladys.on('disconnected', stopPushSubscriptions);

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
  stopPushSubscriptions();
});

logger.info('Starting the Ontario electricity rates integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
