import test from "node:test";
import assert from "node:assert/strict";
import { PartyResolver } from "../src/partyResolver.js";

test("Party contact details are extracted from XML", async () => {
  const mockClient = {
    sendRequest: async () => `
      <ENVELOPE>
        <BODY>
          <LEDGER>
            <NAME>ABC Customer</NAME>
            <LEDGERPHONE>0265123456</LEDGERPHONE>
            <LEDGERMOBILE>9876543210</LEDGERMOBILE>
            <EMAIL>test@example.com</EMAIL>
          </LEDGER>
        </BODY>
      </ENVELOPE>
    `
  };

  const resolver = new PartyResolver(mockClient);
  const result = await resolver.getPartyContact("ABC Customer");

  assert.equal(result.partyName, "ABC Customer");
  assert.equal(result.phone, "0265123456");
  assert.equal(result.mobile, "9876543210");
  assert.equal(result.email, "test@example.com");
});

test("Missing contact fields return empty strings", async () => {
  const mockClient = {
    sendRequest: async () => `
      <ENVELOPE>
        <BODY>
          <LEDGER>
            <NAME>XYZ Customer</NAME>
          </LEDGER>
        </BODY>
      </ENVELOPE>
    `
  };

  const resolver = new PartyResolver(mockClient);
  const result = await resolver.getPartyContact("XYZ Customer");

  assert.equal(result.phone, "");
  assert.equal(result.mobile, "");
  assert.equal(result.email, "");
});

test("Empty party name is rejected", async () => {
  const resolver = new PartyResolver({
    sendRequest: async () => ""
  });

  await assert.rejects(
    resolver.getPartyContact(""),
    /Party name is required/
  );
});
