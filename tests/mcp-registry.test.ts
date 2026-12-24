import { test } from "node:test";
import assert from "node:assert/strict";
import { McpRegistryResource } from "../src/resources/mcp-registry";

test("listApproved calls GET /v1/mcp-registry/approved", async () => {
  const calls: string[] = [];
  const fakeHttp = {
    async get<T>(path: string): Promise<T> {
      calls.push(path);
      return { data: [{ label: "docs", tools: ["search"] }] } as unknown as T;
    },
  };
  const resource = new McpRegistryResource(fakeHttp as any);
  const res = await resource.listApproved();
  assert.deepEqual(calls, ["/v1/mcp-registry/approved"]);
  assert.equal(res.data?.[0]?.label, "docs");
  assert.deepEqual(res.data?.[0]?.tools, ["search"]);
  assert.equal("url" in (res.data?.[0] ?? {}), false);
});

test("listApproved passes through a server with no tool list", async () => {
  const fakeHttp = {
    async get<T>(): Promise<T> {
      return { data: [{ label: "crm", tools: null }] } as unknown as T;
    },
  };
  const resource = new McpRegistryResource(fakeHttp as any);
  const res = await resource.listApproved();
  assert.equal(res.data?.[0]?.tools, null);
});
