// Tally ERP HTTP/XML Client

export class TallyClient {
  constructor(config) {
    this.host = config.host;
    this.port = config.port;
    this.url = `http://${this.host}:${this.port}`;
  }

  async sendRequest(xml) {
    const response = await fetch(this.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/xml"
      },
      body: xml,
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
      throw new Error(
        `Tally HTTP request failed: ${response.status}`
      );
    }

    const result = await response.text();

    if (!result.trim()) {
      throw new Error("Empty response from Tally");
    }

    if (
      result.includes("<LINEERROR>") ||
      result.includes("<STATUS>0</STATUS>")
    ) {
      throw new Error("Tally XML request failed");
    }

    return result;
  }

  async checkConnection() {
    const xml = `
      <ENVELOPE>
        <HEADER>
          <VERSION>1</VERSION>
          <TALLYREQUEST>Export</TALLYREQUEST>
          <TYPE>Collection</TYPE>
          <ID>List of Companies</ID>
        </HEADER>
        <BODY>
          <DESC />
        </BODY>
      </ENVELOPE>
    `;

    return this.sendRequest(xml);
  }

  async fetchVouchers(voucherType) {
    const allowedTypes = ["Sales", "Payment", "Receipt"];

    if (!allowedTypes.includes(voucherType)) {
      throw new Error("Invalid voucher type");
    }

    const xml = `
      <ENVELOPE>
        <HEADER>
          <VERSION>1</VERSION>
          <TALLYREQUEST>Export</TALLYREQUEST>
          <TYPE>Collection</TYPE>
          <ID>FilteredVoucherCollection</ID>
        </HEADER>
        <BODY>
          <DESC>
            <TDL>
              <TDLMESSAGE>
                <COLLECTION NAME="FilteredVoucherCollection">
                  <TYPE>Voucher</TYPE>
                  <FETCH>
                    Date,
                    VoucherNumber,
                    VoucherTypeName,
                    PartyLedgerName,
                    Amount,
                    Narration
                  </FETCH>
                  <FILTER>VoucherTypeFilter</FILTER>
                </COLLECTION>

                <SYSTEM TYPE="Formulae" NAME="VoucherTypeFilter">
                  $VoucherTypeName = "${voucherType}"
                </SYSTEM>

              </TDLMESSAGE>
            </TDL>
          </DESC>
        </BODY>
      </ENVELOPE>
    `;

    return this.sendRequest(xml);
  }

  async fetchSalesInvoices() {
    return this.fetchVouchers("Sales");
  }

  async fetchPaymentVouchers() {
    return this.fetchVouchers("Payment");
  }

  async fetchReceiptVouchers() {
    return this.fetchVouchers("Receipt");
  }
}