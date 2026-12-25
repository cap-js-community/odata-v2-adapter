"use strict";

const http = require("http");
const cds = require("@sap/cds");
const supertest = require("supertest");

const util = require("./_env/util/request");

cds.test(__dirname + "/_env");

const httpAgent = new http.Agent({
  keepAlive: true,
  keepAliveMsecs: 1000,
  maxSockets: 10,
  ca: "ca",
  cert: "cert",
  key: "key",
  rejectUnauthorized: false,
});
cds.env.cov2ap.httpAgent = httpAgent;

let request;

describe("agent", () => {
  beforeAll(async () => {
    await global._init;
    request = supertest(cds.app.server);
  });

  it("Metadata with http agent", async () => {
    let response = await util.callRead(request, "/odata/v2/main/$metadata", {
      accept: "application/xml",
    });
    expect(response.status).toBe(200);
    expect(response.text).toContain("<edmx:Edmx");
    // Second call reuses cached dispatcher
    response = await util.callRead(request, "/odata/v2/main/$metadata", {
      accept: "application/xml",
    });
    expect(response.status).toBe(200);
  });

  it("Read with http agent", async () => {
    const response = await util.callRead(request, "/odata/v2/main/Header?$top=1");
    expect(response.status).toBe(200);
    expect(response.body.d.results).toHaveLength(1);
  });
});
