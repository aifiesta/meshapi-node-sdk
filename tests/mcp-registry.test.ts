import { test } from "node:test";
import assert from "node:assert/strict";
import { McpRegistryResource } from "../src/resources/mcp-registry.js";
import type { McpApprovedResponse } from "../src/resources/mcp-registry.js";

test("listApproved calls GET /v1/mcp-registry/approved and returns the body", async () => {
  const calls: Array<{ method: string; path: string }> = [];
  const body: McpApprovedResponse = {
    object: "list",
    data: [
      { label: "github", tools: ["search_issues"] },
      { label: "docs", tools: null },
    ],
  };
  const fakeHttp = {
    async request(method: string, path: string) {
      calls.push({ method, path });
      return body;
    },
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const resource = new McpRegistryResource(fakeHttp as any);
  const result = await resource.listApproved();

  assert.deepEqual(calls, [{ method: "GET", path: "/v1/mcp-registry/approved" }]);
  assert.equal(result.data.length, 2);
  assert.equal(result.data[0].label, "github");
  assert.deepEqual(result.data[0].tools, ["search_issues"]);
  assert.equal(result.data[1].tools, null);
});
