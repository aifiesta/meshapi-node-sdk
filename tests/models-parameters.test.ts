import { test } from "node:test";
import assert from "node:assert/strict";
import type { HttpClient } from "../src/http.js";
import { ModelsResource } from "../src/resources/models.js";

function fakeHttp(calls: string[]): HttpClient {
  return {
    get: async (path: string) => {
      calls.push(path);
      return {} as unknown;
    },
  } as unknown as HttpClient;
}

test("parameters() calls /v1/models/{model_id}/parameters keeping the slash", async () => {
  const calls: string[] = [];
  const models = new ModelsResource(fakeHttp(calls));
  await models.parameters("openai/gpt-4o-mini");
  assert.deepEqual(calls, ["/v1/models/openai/gpt-4o-mini/parameters"]);
});

test("search() sends a single parameter filter", async () => {
  const calls: string[] = [];
  const models = new ModelsResource(fakeHttp(calls));
  await models.search({ parameter: "tools" });
  assert.deepEqual(calls, ["/v1/models/search?parameter=tools"]);
});

test("search() repeats parameter for each value", async () => {
  const calls: string[] = [];
  const models = new ModelsResource(fakeHttp(calls));
  await models.search({ parameter: ["tools", "response_format"], limit: 5 });
  assert.deepEqual(calls, ["/v1/models/search?parameter=tools&parameter=response_format&limit=5"]);
});

test("search() without parameter is unchanged", async () => {
  const calls: string[] = [];
  const models = new ModelsResource(fakeHttp(calls));
  await models.search();
  assert.deepEqual(calls, ["/v1/models/search"]);
});
