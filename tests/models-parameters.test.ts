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

test("parameters() calls /v1/models/{id}/parameters keeping the slash", async () => {
  const calls: string[] = [];
  const models = new ModelsResource(
    fakeHttp(calls, { published: true, parameters: [{ name: "temperature", support: "all" }] }),
  );
  const res = await models.parameters("openai/gpt-4o");
  assert.equal(calls[0], "/v1/models/openai/gpt-4o/parameters");
  assert.equal(res.parameters?.[0]?.name, "temperature");
  assert.equal(res.parameters?.[0]?.support, "all");
});

test("search() repeats the parameter query param", async () => {
  const calls: string[] = [];
  const models = new ModelsResource(fakeHttp(calls, { total: 0 }));
  await models.search({ parameter: ["tools", "seed"] });
  assert.equal(calls[0], "/v1/models/search?parameter=tools&parameter=seed");
});

test("search() without parameter sends no parameter key", async () => {
  const calls: string[] = [];
  const models = new ModelsResource(fakeHttp(calls, { total: 0 }));
  await models.search({ q: "gpt" });
  assert.equal(calls[0], "/v1/models/search?q=gpt");
});
