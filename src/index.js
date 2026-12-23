import { loadConfig } from "../config/loadConfig.js";
import { logger, createRequestId } from "./logger.js";

// Main application entry point
function startApplication() {
  const requestId = createRequestId();

  try {
    // Load and validate configuration
    const config = loadConfig();

    logger.info(
      "TallyERP WhatsApp service starting",
      {
        environment: config.app.environment,
        whatsappMode: config.whatsapp.provider
      },
      requestId
    );

    logger.info(
      "Tally configuration loaded",
      {
        host: config.tally.host,
        port: config.tally.port,
        pollIntervalMs: config.tally.pollIntervalMs
      },
      requestId
    );

    // Tally and WhatsApp services will be added later
    logger.info(
      "Application initialization successful",
      {
        status: "READY",
        tallyConnected: false,
        whatsappConnected: false
      },
      requestId
    );

  } catch (error) {
    logger.error(
      "Application initialization failed",
      {
        reason: "Invalid configuration",
        errorType: error.name
      },
      requestId
    );

    process.exitCode = 1;
  }
}

startApplication();