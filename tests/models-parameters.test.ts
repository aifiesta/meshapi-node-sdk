import { test } from "node:test";
import assert from "node:assert/strict";
import type { HttpClient } from "../src/http.js";
import { ModelsResource } from "../src/resources/models.js";

function fakeHttp(calls: string[], body: unknown): HttpClient {
  return {
    get: async (path: string) => {
      calls.push(path);
      return body;
    },
  } as unknown as HttpClient;
}

test("models.parameters hits /v1/models/{id}/parameters keeping '/' in the id", async () => {
  const calls: string[] = [];
  const body = { published: true, parameters: [{ name: "temperature", support: "all" }] };
  const models = new ModelsResource(fakeHttp(calls, body));
  const res = await models.parameters("openai/gpt-4o");
  assert.deepEqual(calls, ["/v1/models/openai/gpt-4o/parameters"]);
  assert.equal(res.parameters?.[0]?.name, "temperature");
  assert.equal(res.parameters?.[0]?.support, "all");
});

test("models.search repeats the parameter query value", async () => {
  const calls: string[] = [];
  const models = new ModelsResource(fakeHttp(calls, { total: 0 }));
  await models.search({ q: "gpt", parameter: ["tools", "seed"] });
  assert.equal(calls.length, 1);
  const url = new URL(calls[0]!, "https://api.meshapi.ai");
  assert.equal(url.pathname, "/v1/models/search");
  assert.deepEqual(url.searchParams.getAll("parameter"), ["tools", "seed"]);
  assert.equal(url.searchParams.get("q"), "gpt");
});

test("models.search omits parameter when not given", async () => {
  const calls: string[] = [];
  const models = new ModelsResource(fakeHttp(calls, { total: 0 }));
  await models.search();
  assert.deepEqual(calls, ["/v1/models/search"]);
});
