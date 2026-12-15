import { test } from "node:test";
import assert from "node:assert/strict";
import { ModelsResource } from "../src/resources/models.js";
import type { HttpClient } from "../src/http.js";

function fakeHttp(calls: string[]): HttpClient {
  return {
    get: async (path: string) => {
      calls.push(path);
      return {} as never;
    },
  } as unknown as HttpClient;
}

test("search sends each parameter as a repeated query value", async () => {
  const calls: string[] = [];
  const models = new ModelsResource(fakeHttp(calls));
  await models.search({ parameter: ["tools", "response_format"], limit: 5 });
  assert.equal(calls.length, 1);
  const url = new URL(calls[0], "https://api.meshapi.ai");
  assert.equal(url.pathname, "/v1/models/search");
  assert.deepEqual(url.searchParams.getAll("parameter"), ["tools", "response_format"]);
  assert.equal(url.searchParams.get("limit"), "5");
});

test("search without parameter omits it", async () => {
  const calls: string[] = [];
  const models = new ModelsResource(fakeHttp(calls));
  await models.search();
  assert.equal(calls[0], "/v1/models/search");
});

test("parameters keeps the slash in composite model ids", async () => {
  const calls: string[] = [];
  const models = new ModelsResource(fakeHttp(calls));
  await models.parameters("openai/gpt-4o-mini");
  assert.equal(calls[0], "/v1/models/openai/gpt-4o-mini/parameters");
});

test("get still encodes each path segment", async () => {
  const calls: string[] = [];
  const models = new ModelsResource(fakeHttp(calls));
  await models.get("openai/gpt-4o-mini");
  assert.equal(calls[0], "/v1/models/openai/gpt-4o-mini");
});
