import test from "node:test";
import assert from "node:assert/strict";
import { TallyClient } from "../src/tallyClient.js";

const config = {
  host: "localhost",
  port: 9000
};

test("TallyClient creates correct URL", () => {
  const client = new TallyClient(config);

  assert.equal(
    client.url,
    "http://localhost:9000"
  );
});

test("Invalid voucher type is rejected", async () => {
  const client = new TallyClient(config);

  await assert.rejects(
    client.fetchVouchers("Purchase"),
    /Invalid voucher type/
  );
});

test("Sales voucher XML contains correct filter", async () => {
  const client = new TallyClient(config);

  const originalFetch = globalThis.fetch;

  globalThis.fetch = async (url, options) => {
    assert.equal(url, "http://localhost:9000");
    assert.match(options.body, /VoucherTypeFilter/);
    assert.match(
      options.body,
      /\$VoucherTypeName = "Sales"/
    );

    return {
      ok: true,
      text: async () => "<STATUS>1</STATUS>"
    };
  };

  try {
    const result = await client.fetchSalesInvoices();
    assert.match(result, /STATUS/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Tally XML error is detected", async () => {
  const client = new TallyClient(config);

  const originalFetch = globalThis.fetch;

  globalThis.fetch = async () => ({
    ok: true,
    text: async () => "<STATUS>0</STATUS>"
  });

  try {
    await assert.rejects(
      client.checkConnection(),
      /Tally XML request failed/
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});