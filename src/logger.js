import { randomUUID } from "node:crypto";

// Sensitive information must never appear in logs
const SECRET_KEYS =
  /token|secret|password|authorization|api[_-]?key|credential|cookie/i;

const LEVELS = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40
};

// Generate a unique request ID
export function createRequestId() {
  return randomUUID();
}

// Hide sensitive values from log messages
function redactString(value) {
  let result = value.replace(
    /Bearer\s+\S+/gi,
    "Bearer [REDACTED]"
  );

  const token = process.env.WHATSAPP_ACCESS_TOKEN;

  if (token) {
    result = result.split(token).join("[REDACTED]");
  }

  return result;
}

// Remove confidential fields from log data
function sanitize(value, seen = new WeakSet()) {
  if (typeof value === "string") {
    return redactString(value);
  }

  if (value === null || typeof value !== "object") {
    return value;
  }

  if (seen.has(value)) {
    return "[CIRCULAR]";
  }

  seen.add(value);

  if (Array.isArray(value)) {
    return value.map((item) => sanitize(item, seen));
  }

  const clean = {};

  for (const [key, item] of Object.entries(value)) {
    clean[key] = SECRET_KEYS.test(key)
      ? "[REDACTED]"
      : sanitize(item, seen);
  }

  return clean;
}

// Write a structured application log
export function log(
  level,
  message,
  data = {},
  requestId = createRequestId()
) {
  if (!Object.hasOwn(LEVELS, level)) {
    throw new Error("Invalid log level");
  }

  const configuredLevel =
    process.env.LOG_LEVEL || "info";

  const minimumLevel =
    LEVELS[configuredLevel] ?? LEVELS.info;

  if (LEVELS[level] < minimumLevel) {
    return;
  }

  const entry = {
    timestamp: new Date().toISOString(),
    level,
    requestId,
    message: redactString(String(message)),
    data: sanitize(data)
  };

  const output = JSON.stringify(entry);

  if (level === "error") {
    console.error(output);
  } else {
    console.log(output);
  }
}

// Easy-to-use logging methods
export const logger = {
  debug: (message, data = {}, requestId) =>
    log("debug", message, data, requestId),

  info: (message, data = {}, requestId) =>
    log("info", message, data, requestId),

  warn: (message, data = {}, requestId) =>
    log("warn", message, data, requestId),

  error: (message, data = {}, requestId) =>
    log("error", message, data, requestId)
};