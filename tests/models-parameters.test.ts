import { test } from "node:test";
import assert from "node:assert/strict";
import { ModelsResource } from "../src/resources/models.js";
import type { HttpClient } from "../src/http.js";

function fakeHttp(calls: string[]): HttpClient {
  return {
    get: async (path: string) => {
      calls.push(path);
      return {} as unknown;
    },
  } as unknown as HttpClient;
}

test("search appends each parameter as a repeated query param", async () => {
  const calls: string[] = [];
  const models = new ModelsResource(fakeHttp(calls));
  await models.search({ parameter: ["tools", "response_format"] });
  assert.equal(calls[0], "/v1/models/search?parameter=tools&parameter=response_format");
});

test("search without parameter keeps the bare path", async () => {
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
