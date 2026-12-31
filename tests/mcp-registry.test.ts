import { test } from "node:test";
import assert from "node:assert/strict";
import { McpRegistryResource, type McpRegistryHttp } from "../src/resources/mcpRegistry.js";

test("approved() calls GET /v1/mcp-registry/approved and returns the body", async () => {
  const calls: Array<{ method: string; path: string }> = [];
  const body = { data: [{ label: "docs-search", tools: ["search"] }, { label: "crm", tools: null }] };
  const http: McpRegistryHttp = {
    async request<T>(method: string, path: string): Promise<T> {
      calls.push({ method, path });
      return body as unknown as T;
    },
  };

  const res = await new McpRegistryResource(http).approved();

  assert.deepEqual(calls, [{ method: "GET", path: "/v1/mcp-registry/approved" }]);
  assert.equal(res.data.length, 2);
  assert.equal(res.data[0].label, "docs-search");
  assert.deepEqual(res.data[0].tools, ["search"]);
  assert.equal(res.data[1].tools, null);
  assert.ok(!("url" in res.data[0]));
});

test("approved() propagates errors from the HTTP client", async () => {
  const http: McpRegistryHttp = {
    async request<T>(): Promise<T> {
      throw new Error("mcp_server_not_approved");
    },
  };
  await assert.rejects(() => new McpRegistryResource(http).approved(), /mcp_server_not_approved/);
});
