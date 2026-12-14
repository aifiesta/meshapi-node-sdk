import { test } from "node:test";
import assert from "node:assert/strict";
import type { HttpClient } from "../src/http.js";
import { ModelsResource } from "../src/resources/models.js";

function fakeHttp(response: unknown) {
  const calls: string[] = [];
  const http = {
    async get(path: string) {
      calls.push(path);
      return response;
    },
  } as unknown as HttpClient;
  return { http, calls };
}

test("parameters() calls GET /v1/models/{model_id}/parameters and keeps the slash", async () => {
  const body = {
    model_id: "openai/gpt-4o",
    published: true,
    parameters: [{ name: "temperature", support: "all", providers: ["openai"] }],
  };
  const { http, calls } = fakeHttp(body);
  const models = new ModelsResource(http);
  const res = await models.parameters("openai/gpt-4o");
  assert.deepEqual(calls, ["/v1/models/openai/gpt-4o/parameters"]);
  assert.equal(res.parameters[0].support, "all");
});

test("search() repeats the parameter query param", async () => {
  const { http, calls } = fakeHttp({ data: [], total: 0 });
  const models = new ModelsResource(http);
  await models.search({ parameter: ["tools", "seed"] });
  assert.deepEqual(calls, ["/v1/models/search?parameter=tools&parameter=seed"]);
});

test("search() omits parameter when not given", async () => {
  const { http, calls } = fakeHttp({ data: [], total: 0 });
  const models = new ModelsResource(http);
  await models.search();
  assert.deepEqual(calls, ["/v1/models/search"]);
});
