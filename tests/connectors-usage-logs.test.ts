import { test } from "node:test";
import assert from "node:assert/strict";
import { ConnectorsResource, type ResourceRequest, type ResourceTransport } from "../src/resources/connectors.js";
import { UsageLogsResource } from "../src/resources/usageLogs.js";

function fakeTransport(): { transport: ResourceTransport; calls: ResourceRequest[] } {
  const calls: ResourceRequest[] = [];
  const transport: ResourceTransport = {
    async request<T>(req: ResourceRequest): Promise<T> {
      calls.push(req);
      return {} as T;
    },
  };
  return { transport, calls };
}

test("connectors: list, create and delete hit the end-user connections path", async () => {
  const { transport, calls } = fakeTransport();
  const connectors = new ConnectorsResource(transport);

  await connectors.listEndUserConnections("github", { end_user_id: "u1" });
  await connectors.createEndUserConnection("github", { end_user_id: "u1" });
  await connectors.deleteEndUserConnections("github", { end_user_id: "u1" });

  assert.deepEqual(
    calls.map((c) => c.method),
    ["GET", "POST", "DELETE"],
  );
  for (const c of calls) {
    assert.equal(c.path, "/v1/connectors/github/end-users/connections");
  }
  assert.deepEqual(calls[0].query, { end_user_id: "u1" });
  assert.deepEqual(calls[1].body, { end_user_id: "u1" });
});

test("connectors: toolkit is URL-encoded and required", async () => {
  const { transport, calls } = fakeTransport();
  const connectors = new ConnectorsResource(transport);
  await connectors.listEndUserConnections("a/b");
  assert.equal(calls[0].path, "/v1/connectors/a%2Fb/end-users/connections");
  assert.throws(() => connectors.listEndUserConnections(""), TypeError);
});

test("usage logs: every method maps to its Loki path", async () => {
  const { transport, calls } = fakeTransport();
  const logs = new UsageLogsResource(transport);

  await logs.query({ query: "{service=\"usage\"}" });
  await logs.queryRange({ query: "{service=\"usage\"}", start: 1, end: 2 });
  await logs.labels();
  await logs.labelValues("status");
  await logs.series({ match: "{service=\"usage\"}" });
  await logs.detectedFields();
  await logs.detectedFieldValues("model");
  await logs.detectedLabels();
  await logs.formatQuery({ query: "{a=\"b\"}" });
  await logs.indexStats();
  await logs.indexVolume();
  await logs.indexVolumeRange();
  await logs.patterns();
  await logs.buildInfo();

  const base = "/v1/logs/usage/loki/api/v1";
  assert.deepEqual(
    calls.map((c) => c.path),
    [
      `${base}/query`,
      `${base}/query_range`,
      `${base}/labels`,
      `${base}/label/status/values`,
      `${base}/series`,
      `${base}/detected_fields`,
      `${base}/detected_field/model/values`,
      `${base}/detected_labels`,
      `${base}/format_query`,
      `${base}/index/stats`,
      `${base}/index/volume`,
      `${base}/index/volume_range`,
      `${base}/patterns`,
      `${base}/status/buildinfo`,
    ],
  );
  assert.ok(calls.every((c) => c.method === "GET"));
  assert.deepEqual(calls[1].query, { query: "{service=\"usage\"}", start: 1, end: 2 });
});
