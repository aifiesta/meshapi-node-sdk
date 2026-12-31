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

test("parameters() calls GET /v1/models/{model_id}/parameters and keeps '/' in the id", async () => {
  const calls: string[] = [];
  const body = {
    model_id: "openai/gpt-4o",
    parameters: [
      {
        name: "temperature",
        provider_defaults: {
          openai: { value: 1, source: "doc", source_url: "https://example.com" },
        },
      },
    ],
  };
  const models = new ModelsResource(fakeHttp(calls, body));
  const res = await models.parameters("openai/gpt-4o");
  assert.deepEqual(calls, ["/v1/models/openai/gpt-4o/parameters"]);
  assert.deepEqual(res, body);
});

test("search() sends a single parameter filter", async () => {
  const calls: string[] = [];
  const models = new ModelsResource(fakeHttp(calls));
  await models.search({ parameter: "temperature" });
  assert.deepEqual(calls, ["/v1/models/search?parameter=temperature"]);
});

test("search() repeats parameter for each value in an array", async () => {
  const calls: string[] = [];
  const models = new ModelsResource(fakeHttp(calls));
  await models.search({ parameter: ["temperature", "top_p"], limit: 5 });
  assert.deepEqual(calls, ["/v1/models/search?parameter=temperature&parameter=top_p&limit=5"]);
});

test("search() without parameter is unchanged", async () => {
  const calls: string[] = [];
  const models = new ModelsResource(fakeHttp(calls));
  await models.search();
  assert.deepEqual(calls, ["/v1/models/search"]);
});
