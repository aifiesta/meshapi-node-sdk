import { test } from "node:test";
import assert from "node:assert/strict";
import { McpRegistryResource } from "../src/resources/mcp-registry.js";
import type { HttpClient } from "../src/http.js";

test("listApproved calls GET /v1/mcp-registry/approved and returns the body", async () => {
  const calls: string[] = [];
  const body = { data: [{ label: "docs-search", tools: ["search"] }] };
  const stub = {
    async get<T>(path: string): Promise<T> {
      calls.push(path);
      return body as unknown as T;
    },
  } as unknown as HttpClient;

  const resource = new McpRegistryResource(stub);
  const result = await resource.listApproved();

  assert.deepEqual(calls, ["/v1/mcp-registry/approved"]);
  assert.equal(result.data?.[0]?.label, "docs-search");
  assert.deepEqual(result.data?.[0]?.tools, ["search"]);
  assert.equal("url" in (result.data?.[0] ?? {}), false);
});

test("listApproved accepts an unrestricted tool list", async () => {
  const stub = {
    async get<T>(): Promise<T> {
      return { data: [{ label: "crm", tools: null }] } as unknown as T;
    },
  } as unknown as HttpClient;

  const result = await new McpRegistryResource(stub).listApproved();
  assert.equal(result.data?.[0]?.tools, null);
});
