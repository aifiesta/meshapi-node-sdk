import { test } from "node:test";
import assert from "node:assert/strict";
import type { HttpClient } from "../src/http.js";
import { ModelsResource } from "../src/resources/models.js";

function mockHttp(response: unknown) {
  const calls: string[] = [];
  const http = {
    get: async (path: string) => {
      calls.push(path);
      return response;
    },
  } as unknown as HttpClient;
  return { http, calls };
}

test("models.parameters calls GET /v1/models/{id}/parameters keeping '/'", async () => {
  const body = {
    model_id: "openai/gpt-4o",
    parameters: [
      {
        name: "temperature",
        provider_defaults: [
          { provider: "openai", value: 1, source: "doc", source_url: "https://example.com" },
        ],
      },
    ],
  };
  const { http, calls } = mockHttp(body);
  const res = await new ModelsResource(http).parameters("openai/gpt-4o");
  assert.deepEqual(calls, ["/v1/models/openai/gpt-4o/parameters"]);
  assert.equal(res.parameters?.[0]?.name, "temperature");
  assert.equal(res.parameters?.[0]?.provider_defaults?.[0]?.source, "doc");
});

test("models.search sends a single parameter filter", async () => {
  const { http, calls } = mockHttp({ data: [], total: 0 });
  await new ModelsResource(http).search({ parameter: "top_p" });
  assert.deepEqual(calls, ["/v1/models/search?parameter=top_p"]);
});

test("models.search repeats the parameter filter for an array", async () => {
  const { http, calls } = mockHttp({ data: [], total: 0 });
  await new ModelsResource(http).search({ parameter: ["top_p", "temperature"] });
  assert.deepEqual(calls, ["/v1/models/search?parameter=top_p&parameter=temperature"]);
});

test("models.search without params has no query string", async () => {
  const { http, calls } = mockHttp({ data: [], total: 0 });
  await new ModelsResource(http).search();
  assert.deepEqual(calls, ["/v1/models/search"]);
});
