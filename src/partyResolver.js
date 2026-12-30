// Resolve party contact details from Tally XML

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function getTag(xml, tagName) {
  const regex = new RegExp(
    `<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`,
    "i"
  );

  const match = xml.match(regex);
  return match ? match[1].trim() : "";
}

export class PartyResolver {
  constructor(tallyClient) {
    this.tallyClient = tallyClient;
  }

  async getPartyContact(partyName) {
    if (!partyName || !partyName.trim()) {
      throw new Error("Party name is required");
    }

    const safeName = escapeXml(partyName.trim());

    const xml = `
      <ENVELOPE>
        <HEADER>
          <VERSION>1</VERSION>
          <TALLYREQUEST>Export</TALLYREQUEST>
          <TYPE>Object</TYPE>
          <SUBTYPE>Ledger</SUBTYPE>
          <ID TYPE="Name">${safeName}</ID>
        </HEADER>
        <BODY>
          <DESC>
            <FETCHLIST>
              <FETCH>NAME</FETCH>
              <FETCH>LEDGERPHONE</FETCH>
              <FETCH>LEDGERMOBILE</FETCH>
              <FETCH>EMAIL</FETCH>
            </FETCHLIST>
          </DESC>
        </BODY>
      </ENVELOPE>
    `;

    const response = await this.tallyClient.sendRequest(xml);

    return {
      partyName: getTag(response, "NAME") || partyName,
      phone: getTag(response, "LEDGERPHONE"),
      mobile: getTag(response, "LEDGERMOBILE"),
      email: getTag(response, "EMAIL")
    };
  }
}