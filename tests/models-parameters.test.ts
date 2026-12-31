import { test } from "node:test";
import assert from "node:assert/strict";
import { ModelsResource } from "../src/resources/models.js";

function fakeHttp(response: unknown) {
  const calls: string[] = [];
  const http = {
    get: async (path: string) => {
      calls.push(path);
      return response;
    },
  };
  return { http: http as any, calls };
}

test("parameters() calls /v1/models/{id}/parameters keeping the slash", async () => {
  const body = {
    published: true,
    parameters: [{ name: "temperature", support: "all", providers: ["openai"] }],
  };
  const { http, calls } = fakeHttp(body);
  const res = await new ModelsResource(http).parameters("openai/gpt-4o");
  assert.equal(calls[0], "/v1/models/openai/gpt-4o/parameters");
  assert.equal(res.parameters[0].support, "all");
});

test("search() repeats the parameter query value", async () => {
  const { http, calls } = fakeHttp({ total: 0 });
  await new ModelsResource(http).search({ parameter: ["tools", "seed"], limit: 5 });
  const url = new URL(calls[0], "https://api.meshapi.ai");
  assert.equal(url.pathname, "/v1/models/search");
  assert.deepEqual(url.searchParams.getAll("parameter"), ["tools", "seed"]);
  assert.equal(url.searchParams.get("limit"), "5");
});

test("search() without parameter sends no parameter key", async () => {
  const { http, calls } = fakeHttp({ total: 0 });
  await new ModelsResource(http).search();
  assert.equal(calls[0], "/v1/models/search");
});
