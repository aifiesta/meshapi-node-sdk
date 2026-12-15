import { test } from "node:test";
import assert from "node:assert/strict";
import type { HttpClient } from "../src/http.js";
import { ModelsResource } from "../src/resources/models.js";

function stubHttp(response: unknown = {}) {
  const calls: string[] = [];
  const http = {
    get: async (path: string) => {
      calls.push(path);
      return response;
    },
  } as unknown as HttpClient;
  return { http, calls };
}

test("parameters() calls GET /v1/models/{id}/parameters keeping the slash", async () => {
  const body = { parameters: [{ name: "temperature", support: "all" }] };
  const { http, calls } = stubHttp(body);
  const models = new ModelsResource(http);
  const res = await models.parameters("openai/gpt-4o");
  assert.deepEqual(calls, ["/v1/models/openai/gpt-4o/parameters"]);
  assert.equal(res.parameters[0].support, "all");
});

test("search() repeats the parameter query param", async () => {
  const { http, calls } = stubHttp({});
  const models = new ModelsResource(http);
  await models.search({ parameter: ["tools", "seed"] });
  assert.equal(calls[0], "/v1/models/search?parameter=tools&parameter=seed");
});

test("search() omits parameter when not given", async () => {
  const { http, calls } = stubHttp({});
  const models = new ModelsResource(http);
  await models.search();
  assert.equal(calls[0], "/v1/models/search");
});
