import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { loadEnvFile } from "node:process";

// Load local environment settings
const envPath = resolve(process.cwd(), ".env");

if (existsSync(envPath)) {
  loadEnvFile(envPath);
}

// Read a setting or use its default value
function getEnv(name, defaultValue = "") {
  const value = process.env[name];

  if (value === undefined || value.trim() === "") {
    return defaultValue;
  }

  return value.trim();
}

// Validate a positive integer
function getPositiveInteger(name, defaultValue) {
  const value = getEnv(name, String(defaultValue));
  const number = Number(value);

  if (!Number.isSafeInteger(number) || number <= 0) {
    throw new Error(
      `${name} must be a positive integer`
    );
  }

  return number;
}

// Load and validate application configuration
export function loadConfig() {
  const provider = getEnv("WHATSAPP_PROVIDER", "mock");

  if (!["mock", "live"].includes(provider)) {
    throw new Error(
      "WHATSAPP_PROVIDER must be mock or live"
    );
  }

  const config = {
    tally: {
      host: getEnv("TALLY_HOST", "localhost"),
      port: getPositiveInteger("TALLY_PORT", 9000),
      pollIntervalMs: getPositiveInteger(
        "TALLY_POLL_INTERVAL_MS",
        5000
      )
    },

    whatsapp: {
      provider,
      accessToken: getEnv("WHATSAPP_ACCESS_TOKEN"),
      phoneNumberId: getEnv("WHATSAPP_PHONE_NUMBER_ID"),
      apiVersion: getEnv("WHATSAPP_API_VERSION")
    },

    app: {
      environment: getEnv("NODE_ENV", "development"),
      logLevel: getEnv("LOG_LEVEL", "info")
    }
  };

  if (config.tally.port > 65535) {
    throw new Error("TALLY_PORT must be 65535 or less");
  }

  if (provider === "live") {
    if (
      !config.whatsapp.accessToken ||
      !config.whatsapp.phoneNumberId ||
      !config.whatsapp.apiVersion
    ) {
      throw new Error(
        "Live WhatsApp mode requires API credentials"
      );
    }
  }

  return config;
}