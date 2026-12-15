import { test } from "node:test";
import assert from "node:assert/strict";
import type { HttpClient } from "../src/http.js";
import { ModelsResource } from "../src/resources/models.js";

function fakeHttp() {
  const calls: string[] = [];
  const http = {
    async get<T>(path: string): Promise<T> {
      calls.push(path);
      return {} as T;
    },
  } as unknown as HttpClient;
  return { http, calls };
}

test("models.parameters calls /v1/models/{model_id}/parameters and keeps '/' in the id", async () => {
  const { http, calls } = fakeHttp();
  const models = new ModelsResource(http);
  await models.parameters("openai/gpt-4o");
  assert.deepEqual(calls, ["/v1/models/openai/gpt-4o/parameters"]);
});

test("models.search sends a single parameter filter", async () => {
  const { http, calls } = fakeHttp();
  const models = new ModelsResource(http);
  await models.search({ parameter: "seed" });
  assert.equal(calls[0], "/v1/models/search?parameter=seed");
});

test("models.search repeats parameter for each name", async () => {
  const { http, calls } = fakeHttp();
  const models = new ModelsResource(http);
  await models.search({ q: "gpt", parameter: ["seed", "tools"] });
  assert.equal(calls[0], "/v1/models/search?q=gpt&parameter=seed&parameter=tools");
});

test("models.search without params hits the bare path", async () => {
  const { http, calls } = fakeHttp();
  const models = new ModelsResource(http);
  await models.search();
  assert.equal(calls[0], "/v1/models/search");
});
