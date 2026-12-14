import { test } from "node:test";
import assert from "node:assert/strict";
import type { HttpClient } from "../src/http.js";
import { ModelsResource } from "../src/resources/models.js";

function fakeHttp(response: unknown) {
  const calls: string[] = [];
  const http = {
    get: async (path: string) => {
      calls.push(path);
      return response;
    },
  };
  return { http: http as unknown as HttpClient, calls };
}

test("parameters() calls GET /v1/models/{id}/parameters keeping the slash", async () => {
  const body = { parameters: [{ name: "temperature", support: "all", providers: ["openai"] }] };
  const { http, calls } = fakeHttp(body);
  const res = await new ModelsResource(http).parameters("openai/gpt-4o");
  assert.deepEqual(calls, ["/v1/models/openai/gpt-4o/parameters"]);
  assert.equal(res.parameters[0].support, "all");
});

test("search() repeats the parameter query for each name", async () => {
  const { http, calls } = fakeHttp({ data: [], total: 0 });
  await new ModelsResource(http).search({ parameter: ["tools", "seed"] });
  assert.equal(calls[0], "/v1/models/search?parameter=tools&parameter=seed");
});

test("search() omits parameter when not given", async () => {
  const { http, calls } = fakeHttp({ data: [], total: 0 });
  await new ModelsResource(http).search({ q: "gpt" });
  assert.equal(calls[0], "/v1/models/search?q=gpt");
});
