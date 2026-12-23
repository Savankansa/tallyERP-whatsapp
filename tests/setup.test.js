import test from "node:test";
import assert from "node:assert/strict";

import { loadConfig } from "../config/loadConfig.js";
import {
  logger,
  createRequestId
} from "../src/logger.js";

// Test 1: Configuration loads successfully
test("Configuration loads correctly", () => {
  const config = loadConfig();

  assert.ok(config.tally);
  assert.ok(config.whatsapp);
  assert.ok(config.app);

  assert.equal(typeof config.tally.host, "string");
  assert.ok(config.tally.port > 0);
  assert.ok(config.tally.pollIntervalMs > 0);
});

// Test 2: Invalid Tally port is rejected
test("Invalid Tally port is rejected", () => {
  const original = process.env.TALLY_PORT;

  try {
    process.env.TALLY_PORT = "-1";

    assert.throws(
      () => loadConfig(),
      /TALLY_PORT must be a positive integer/
    );
  } finally {
    if (original === undefined) {
      delete process.env.TALLY_PORT;
    } else {
      process.env.TALLY_PORT = original;
    }
  }
});

// Test 3: Invalid WhatsApp mode is rejected
test("Invalid WhatsApp mode is rejected", () => {
  const original = process.env.WHATSAPP_PROVIDER;

  try {
    process.env.WHATSAPP_PROVIDER = "invalid";

    assert.throws(
      () => loadConfig(),
      /WHATSAPP_PROVIDER must be mock or live/
    );
  } finally {
    if (original === undefined) {
      delete process.env.WHATSAPP_PROVIDER;
    } else {
      process.env.WHATSAPP_PROVIDER = original;
    }
  }
});

// Test 4: Request IDs are unique
test("Request IDs are unique", () => {
  const first = createRequestId();
  const second = createRequestId();

  assert.notEqual(first, second);
  assert.equal(typeof first, "string");
  assert.equal(typeof second, "string");
});

// Test 5: Logger hides sensitive fields
test("Logger redacts access tokens", () => {
  const originalLog = console.log;
  const originalLevel = process.env.LOG_LEVEL;

  let capturedOutput = "";

  try {
    process.env.LOG_LEVEL = "info";

    console.log = (message) => {
      capturedOutput = message;
    };

    logger.info(
      "Security test",
      {
        accessToken: "fake-secret",
        event: "test"
      },
      "test-request-123"
    );
  } finally {
    console.log = originalLog;

    if (originalLevel === undefined) {
      delete process.env.LOG_LEVEL;
    } else {
      process.env.LOG_LEVEL = originalLevel;
    }
  }

  const result = JSON.parse(capturedOutput);

  assert.equal(result.level, "info");
  assert.equal(result.requestId, "test-request-123");
  assert.equal(result.data.accessToken, "[REDACTED]");
  assert.equal(result.data.event, "test");

  assert.ok(!capturedOutput.includes("fake-secret"));
});