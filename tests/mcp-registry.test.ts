import { test } from 'node:test';
import assert from 'node:assert/strict';
import { McpRegistryResource } from '../src/resources/mcp-registry.js';
import type { ApprovedMcpServersResponse } from '../src/resources/mcp-registry.js';

test('listApproved calls GET /v1/mcp-registry/approved', async () => {
  const calls: string[] = [];
  const body: ApprovedMcpServersResponse = {
    data: [
      { label: 'docs-search', tools: ['search'] },
      { label: 'github', tools: null },
    ],
  };
  const fakeHttp = {
    async get<T>(path: string): Promise<T> {
      calls.push(path);
      return body as unknown as T;
    },
  };

  const resource = new McpRegistryResource(fakeHttp as never);
  const result = await resource.listApproved();

  assert.deepEqual(calls, ['/v1/mcp-registry/approved']);
  assert.equal(result.data?.length, 2);
  assert.equal(result.data?.[0].label, 'docs-search');
  assert.deepEqual(result.data?.[0].tools, ['search']);
  assert.equal(result.data?.[1].tools, null);
});

test('listApproved surfaces errors from the HTTP client', async () => {
  const fakeHttp = {
    async get(): Promise<never> {
      throw new Error('mcp_server_not_approved');
    },
  };
  const resource = new McpRegistryResource(fakeHttp as never);
  await assert.rejects(() => resource.listApproved(), /mcp_server_not_approved/);
});
