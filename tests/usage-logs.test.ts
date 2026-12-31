import { test } from "node:test";
import assert from "node:assert/strict";
import { UsageLogsResource } from "../src/resources/logs.js";

function fakeHttp() {
  const calls: string[] = [];
  const http = {
    get: async (path: string) => {
      calls.push(path);
      return { status: "success", data: [] };
    },
  };
  return { http: http as never, calls };
}

const BASE = "/v1/logs/usage/loki/api/v1";

test("queryRange sends query parameters", async () => {
  const { http, calls } = fakeHttp();
  const logs = new UsageLogsResource(http);
  await logs.queryRange({ query: '{service="usage"}', since: "1h", limit: 10 });
  const url = new URL(calls[0], "https://api.meshapi.ai");
  assert.equal(url.pathname, `${BASE}/query_range`);
  assert.equal(url.searchParams.get("query"), '{service="usage"}');
  assert.equal(url.searchParams.get("since"), "1h");
  assert.equal(url.searchParams.get("limit"), "10");
});

test("labelValues and detectedFieldValues encode the name", async () => {
  const { http, calls } = fakeHttp();
  const logs = new UsageLogsResource(http);
  await logs.labelValues("a/b");
  await logs.detectedFieldValues("cost_usd");
  assert.equal(calls[0], `${BASE}/label/a%2Fb/values`);
  assert.equal(calls[1], `${BASE}/detected_field/cost_usd/values`);
});

test("series sends repeated match[] values", async () => {
  const { http, calls } = fakeHttp();
  const logs = new UsageLogsResource(http);
  await logs.series({ match: ["{a=\"1\"}", "{b=\"2\"}"] });
  const url = new URL(calls[0], "https://api.meshapi.ai");
  assert.deepEqual(url.searchParams.getAll("match[]"), ["{a=\"1\"}", "{b=\"2\"}"]);
});

test("every endpoint maps to its path", async () => {
  const { http, calls } = fakeHttp();
  const logs = new UsageLogsResource(http);
  await logs.query({ query: "x" });
  await logs.labels();
  await logs.detectedFields();
  await logs.detectedLabels();
  await logs.formatQuery({ query: "x" });
  await logs.indexStats({ query: "x" });
  await logs.indexVolume({ query: "x" });
  await logs.indexVolumeRange({ query: "x" });
  await logs.patterns({ query: "x" });
  await logs.buildInfo();
  const paths = calls.map((c) => c.split("?")[0]);
  assert.deepEqual(paths, [
    `${BASE}/query`,
    `${BASE}/labels`,
    `${BASE}/detected_fields`,
    `${BASE}/detected_labels`,
    `${BASE}/format_query`,
    `${BASE}/index/stats`,
    `${BASE}/index/volume`,
    `${BASE}/index/volume_range`,
    `${BASE}/patterns`,
    `${BASE}/status/buildinfo`,
  ]);
});
