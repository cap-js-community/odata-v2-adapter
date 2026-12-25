"use strict";

const cds = require("@sap/cds");
const supertest = require("supertest");

const util = require("../_env/util/request");

process.env.TEST_COV2AP_COMPRESSION = "false";

cds.test(__dirname + "/../_env");
cds.env.cov2ap.cacheMetadata = "stream";

let request;

describe("main", () => {
  beforeAll(async () => {
    await global._init;
    request = supertest(cds.app.server);
  });

  it.each(["*", "*;q=0.5", "123"])("GET $metadata with Accept-Language: %s", async (locale) => {
    const defaultResponse = await util.callRead(request, "/odata/v2/main/$metadata", {
      "accept-language": cds.env.i18n.default_language,
    });
    expect(defaultResponse.status).toBe(200);
    expect(defaultResponse.text).toContain("<edmx:Edmx");

    for (let i = 0; i < 2; i++) {
      const response = await util.callRead(request, "/odata/v2/main/$metadata", {
        "accept-language": locale,
      });
      expect(response.status).toBe(200);
      expect(response.headers["content-type"]).toBe("application/xml");
      expect(response.text).toBe(defaultResponse.text);
    }
  });

  it("GET $metadata", async () => {
    const response = await util.callRead(request, "/odata/v2/main/$metadata", {
      accept: "application/xml",
    });
    expect(response.body).toBeDefined();
    expect(response.headers).toMatchObject({
      "x-request-id": expect.any(String),
      "x-correlation-id": expect.any(String),
      "x-correlationid": expect.any(String),
      connection: "keep-alive",
      "content-type": "application/xml",
      date: expect.any(String),
      etag: expect.any(String),
      "keep-alive": expect.stringMatching(/timeout=.*/),
      dataserviceversion: "2.0",
      "transfer-encoding": "chunked",
    });
    expect(response.headers["content-length"]).not.toBeDefined();
    expect(response.text).toMatchSnapshot();
  });
});
