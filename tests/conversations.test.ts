import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ConversationsResource } from '../src/resources/conversations';
import { MemoryBindingsResource } from '../src/resources/memory-bindings';
import type { ResourceTransport } from '../src/types-conversations';

interface Call { method: string; path: string; options?: Record<string, unknown> }

function fake(): { transport: ResourceTransport; calls: Call[] } {
  const calls: Call[] = [];
  const transport: ResourceTransport = {
    async request<T>(method: string, path: string, options?: Record<string, unknown>): Promise<T> {
      calls.push({ method, path, options });
      return { id: 'x' } as unknown as T;
    },
  } as ResourceTransport;
  return { transport, calls };
}

test('conversation methods hit the right routes', async () => {
  const { transport, calls } = fake();
  const c = new ConversationsResource(transport);
  await c.create({});
  await c.list();
  await c.retrieve('conv_1');
  await c.delete('conv_1');
  await c.listItems('conv_1');
  await c.addItems('conv_1', { items: [], turn_id: 't1' });
  await c.deleteItems('conv_1');
  await c.compact('conv_1');
  await c.closeTurn('conv_1', 't/1');
  assert.deepEqual(
    calls.map((x) => `${x.method} ${x.path}`),
    [
      'POST /v1/conversations',
      'GET /v1/conversations',
      'GET /v1/conversations/conv_1',
      'DELETE /v1/conversations/conv_1',
      'GET /v1/conversations/conv_1/items',
      'POST /v1/conversations/conv_1/items',
      'DELETE /v1/conversations/conv_1/items',
      'POST /v1/conversations/conv_1/compact',
      'POST /v1/conversations/conv_1/turns/t%2F1/close',
    ],
  );
});

test('endUser is sent as X-Mesh-End-User', async () => {
  const { transport, calls } = fake();
  await new ConversationsResource(transport).retrieve('conv_1', { endUser: 'u1' });
  assert.deepEqual(calls[0].options?.headers, { 'X-Mesh-End-User': 'u1' });
});

test('memory binding methods hit the right routes', async () => {
  const { transport, calls } = fake();
  const m = new MemoryBindingsResource(transport);
  await m.list();
  await m.create({});
  await m.preview({});
  await m.delete('b1');
  await m.copyToOrg('my-memory');
  assert.deepEqual(
    calls.map((x) => `${x.method} ${x.path}`),
    [
      'GET /v1/memories/bindings',
      'POST /v1/memories/bindings',
      'POST /v1/memories/bindings/preview',
      'DELETE /v1/memories/bindings/b1',
      'POST /v1/memories/my-memory/copy-to-org',
    ],
  );
});
