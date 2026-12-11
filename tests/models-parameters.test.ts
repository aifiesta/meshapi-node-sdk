import { test } from "node:test";
import assert from "node:assert/strict";
import type { HttpClient } from "../src/http.js";
import { ModelsResource } from "../src/resources/models.js";
import type { ModelParametersResponse } from "../src/resources/models.js";

function fakeHttp(response: unknown) {
  const calls: Array<{ path: string; opts: unknown }> = [];
  const http = {
    async get(path: string, opts?: unknown) {
      calls.push({ path, opts });
      return response;
    },
  };
  return { http: http as unknown as HttpClient, calls };
}

test("getParameters calls GET /v1/models/{model_id}/parameters keeping '/' in the id", async () => {
  const body: ModelParametersResponse = {
    model_id: "openai/gpt-4o",
    published: true,
    parameters: [
      {
        name: "temperature",
        description: "Sampling temperature.",
        schema: { type: "number" },
        defaults: { "/v1/chat/completions": 1 },
        support: "all",
        providers: ["openai"],
      },
      { name: "seed", support: "unknown", providers: [] },
    ],
  };
  const { http, calls } = fakeHttp(body);
  const models = new ModelsResource(http);

  const result = await models.getParameters("openai/gpt-4o");

  assert.equal(calls.length, 1);
  assert.equal(calls[0].path, "/v1/models/openai/gpt-4o/parameters");
  assert.deepEqual(result, body);
  assert.equal(result.parameters[1].support, "unknown");
});

test("getParameters encodes each path segment", async () => {
  const { http, calls } = fakeHttp({ parameters: [] });
  const models = new ModelsResource(http);

  await models.getParameters("openai/gpt 4o");

  assert.equal(calls[0].path, "/v1/models/openai/gpt%204o/parameters");
});

test("getParameters forwards request options", async () => {
  const { http, calls } = fakeHttp({ parameters: [] });
  const models = new ModelsResource(http);
  const opts = { timeout: 5000 } as never;

  await models.getParameters("openai/gpt-4o", opts);

  assert.equal(calls[0].opts, opts);
});
