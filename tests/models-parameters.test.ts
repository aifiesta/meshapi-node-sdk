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
  };
  return { http: http as unknown as HttpClient, calls };
}

test("parameters() calls GET /v1/models/{model_id}/parameters and keeps '/' in the id", async () => {
  const { http, calls } = fakeHttp();
  const models = new ModelsResource(http);
  await models.parameters("openai/gpt-4o");
  assert.deepEqual(calls, ["/v1/models/openai/gpt-4o/parameters"]);
});

test("search() sends a single parameter filter", async () => {
  const { http, calls } = fakeHttp();
  const models = new ModelsResource(http);
  await models.search({ parameter: "temperature" });
  assert.equal(calls[0], "/v1/models/search?parameter=temperature");
});

test("search() repeats the parameter filter for each value", async () => {
  const { http, calls } = fakeHttp();
  const models = new ModelsResource(http);
  await models.search({ parameter: ["temperature", "top_p"] });
  assert.equal(calls[0], "/v1/models/search?parameter=temperature&parameter=top_p");
});

test("search() without params still hits the bare path", async () => {
  const { http, calls } = fakeHttp();
  const models = new ModelsResource(http);
  await models.search();
  assert.equal(calls[0], "/v1/models/search");
});
