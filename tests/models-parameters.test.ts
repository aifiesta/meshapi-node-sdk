import { test } from "node:test";
import assert from "node:assert/strict";
import type { HttpClient } from "../src/http.js";
import { ModelsResource, type ModelParametersResponse } from "../src/resources/models.js";

function fakeHttp(response: unknown) {
  const calls: string[] = [];
  const http = {
    get: async (path: string) => {
      calls.push(path);
      return response;
    },
  } as unknown as HttpClient;
  return { http, calls };
}

test("models.parameters calls GET /v1/models/{model_id}/parameters and keeps '/' in the id", async () => {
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

  const result = await models.parameters("openai/gpt-4o");

  assert.deepEqual(calls, ["/v1/models/openai/gpt-4o/parameters"]);
  assert.equal(result.parameters.length, 2);
  assert.equal(result.parameters[0].support, "all");
  assert.equal(result.parameters[1].support, "unknown");
});

test("models.parameters encodes each path segment", async () => {
  const { http, calls } = fakeHttp({ parameters: [] });
  const models = new ModelsResource(http);

  await models.parameters("vendor/model name");

  assert.deepEqual(calls, ["/v1/models/vendor/model%20name/parameters"]);
});
