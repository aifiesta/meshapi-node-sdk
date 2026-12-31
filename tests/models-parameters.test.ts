import { test } from "node:test";
import assert from "node:assert/strict";
import { ModelsResource } from "../src/resources/models.js";

function fakeHttp(response: unknown = {}) {
  const calls: string[] = [];
  const http = {
    get: async (path: string) => {
      calls.push(path);
      return response;
    },
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { http: http as any, calls };
}

test("search appends repeatable parameter filter", async () => {
  const { http, calls } = fakeHttp({ data: [], total: 0 });
  const models = new ModelsResource(http);
  await models.search({ parameter: ["tools", "response_format"], limit: 5 });
  assert.equal(calls.length, 1);
  const url = new URL(calls[0], "https://api.meshapi.ai");
  assert.equal(url.pathname, "/v1/models/search");
  assert.deepEqual(url.searchParams.getAll("parameter"), ["tools", "response_format"]);
  assert.equal(url.searchParams.get("limit"), "5");
});

test("search without parameter sends no parameter key", async () => {
  const { http, calls } = fakeHttp({ data: [], total: 0 });
  const models = new ModelsResource(http);
  await models.search();
  assert.equal(calls[0], "/v1/models/search");
});

test("getParameters hits the parameters path and keeps slashes in the id", async () => {
  const body = {
    model_id: "openai/gpt-4o",
    published: true,
    parameters: [{ name: "temperature", support: "all", providers: ["openai"] }],
  };
  const { http, calls } = fakeHttp(body);
  const models = new ModelsResource(http);
  const res = await models.getParameters("openai/gpt-4o");
  assert.equal(calls[0], "/v1/models/openai/gpt-4o/parameters");
  assert.equal(res.parameters[0].support, "all");
});
