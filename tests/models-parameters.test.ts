import { test } from "node:test";
import assert from "node:assert/strict";
import type { HttpClient } from "../src/http.js";
import { ModelsResource } from "../src/resources/models.js";
import type { ModelParameters } from "../src/resources/models.js";

function fakeHttp(response: unknown) {
  const calls: { path: string; opts: unknown }[] = [];
  const http = {
    async get(path: string, opts?: unknown) {
      calls.push({ path, opts });
      return response;
    },
  } as unknown as HttpClient;
  return { http, calls };
}

test("models.parameters calls GET /v1/models/{id}/parameters keeping the slash", async () => {
  const body: ModelParameters = {
    model_id: "openai/gpt-4o",
    published: true,
    parameters: [
      { name: "temperature", support: "all", providers: ["openai"] },
      { name: "seed", support: "unknown", providers: [] },
    ],
  };
  const { http, calls } = fakeHttp(body);
  const models = new ModelsResource(http);

  const result = await models.parameters("openai/gpt-4o");

  assert.equal(calls.length, 1);
  assert.equal(calls[0].path, "/v1/models/openai/gpt-4o/parameters");
  assert.deepEqual(result, body);
  assert.equal(result.parameters[1].support, "unknown");
});

test("models.parameters encodes each id segment", async () => {
  const { http, calls } = fakeHttp({ parameters: [] });
  const models = new ModelsResource(http);

  await models.parameters("vendor/model name");

  assert.equal(calls[0].path, "/v1/models/vendor/model%20name/parameters");
});

test("models.parameters forwards request options", async () => {
  const { http, calls } = fakeHttp({ parameters: [] });
  const models = new ModelsResource(http);
  const opts = { timeout: 1000 } as never;

  await models.parameters("openai/gpt-4o", opts);

  assert.equal(calls[0].opts, opts);
});
