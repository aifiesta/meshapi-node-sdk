import { test } from "node:test";
import assert from "node:assert/strict";
import type { HttpClient } from "../src/http.js";
import { ModelsResource } from "../src/resources/models.js";

function fakeHttp(calls: string[], body: unknown = {}): HttpClient {
  return {
    get: async (path: string) => {
      calls.push(path);
      return body;
    },
  } as unknown as HttpClient;
}

test("parameters() calls GET /v1/models/{model_id}/parameters and keeps the slash", async () => {
  const calls: string[] = [];
  const body = {
    model_id: "openai/gpt-4o-mini",
    parameters: [
      {
        name: "temperature",
        provider_defaults: [
          { provider: "openai", value: 1, source: "doc", source_url: "https://example.com" },
        ],
      },
    ],
  };
  const models = new ModelsResource(fakeHttp(calls, body));
  const res = await models.parameters("openai/gpt-4o-mini");
  assert.deepEqual(calls, ["/v1/models/openai/gpt-4o-mini/parameters"]);
  assert.equal(res.parameters?.[0]?.name, "temperature");
});

test("search() sends a single parameter filter", async () => {
  const calls: string[] = [];
  const models = new ModelsResource(fakeHttp(calls));
  await models.search({ parameter: "temperature" });
  assert.deepEqual(calls, ["/v1/models/search?parameter=temperature"]);
});

test("search() repeats the parameter filter for each value", async () => {
  const calls: string[] = [];
  const models = new ModelsResource(fakeHttp(calls));
  await models.search({ q: "gpt", parameter: ["temperature", "top_p"] });
  assert.deepEqual(calls, ["/v1/models/search?q=gpt&parameter=temperature&parameter=top_p"]);
});

test("search() without params still hits the bare path", async () => {
  const calls: string[] = [];
  const models = new ModelsResource(fakeHttp(calls));
  await models.search();
  assert.deepEqual(calls, ["/v1/models/search"]);
});
