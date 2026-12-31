import { test } from 'node:test';
import assert from 'node:assert/strict';
import { McpRegistryResource } from '../src/resources/mcpRegistry.js';

test('mcpRegistry.listApproved calls GET /v1/mcp-registry/approved', async () => {
  const calls: string[] = [];
  const fakeHttp = {
    async get<T>(path: string): Promise<T> {
      calls.push(path);
      return { data: [{ label: 'github', tools: ['search_issues'] }] } as unknown as T;
    },
  };

  const resource = new McpRegistryResource(fakeHttp as any);
  const res = await resource.listApproved();

  assert.deepEqual(calls, ['/v1/mcp-registry/approved']);
  assert.equal(res.data?.[0]?.label, 'github');
  assert.deepEqual(res.data?.[0]?.tools, ['search_issues']);
  assert.equal('url' in (res.data?.[0] ?? {}), false);
});

test('mcpRegistry.listApproved passes through entries without a tool list', async () => {
  const fakeHttp = {
    async get<T>(): Promise<T> {
      return { data: [{ label: 'notion', tools: null }] } as unknown as T;
    },
  };

  const resource = new McpRegistryResource(fakeHttp as any);
  const res = await resource.listApproved();

  assert.equal(res.data?.[0]?.tools, null);
});
