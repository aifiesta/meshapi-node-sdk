import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ConversationsResource, type ConversationsTransport } from '../src/resources/conversations.js';
import { MemoryBindingsResource } from '../src/resources/memory-bindings.js';

interface Call {
  method: string;
  path: string;
  options?: { body?: unknown; query?: unknown };
}

function fakeTransport(calls: Call[]): ConversationsTransport {
  return {
    async request<T>(method: string, path: string, options?: { body?: unknown; query?: unknown }): Promise<T> {
      calls.push({ method, path, options });
      return { id: 'x' } as T;
    },
  } as ConversationsTransport;
}

test('conversations routes', async () => {
  const calls: Call[] = [];
  const c = new ConversationsResource(fakeTransport(calls));
  await c.create();
  await c.list({ limit: 10 });
  await c.retrieve('conv 1');
  await c.delete('c1');
  await c.listItems('c1');
  await c.addItems('c1', { items: [{ role: 'user' }], turn_id: 't1', end_user: 'u1' });
  await c.deleteItems('c1');
  await c.compact('c1');
  await c.closeTurn('c1', 't1');
  assert.deepEqual(
    calls.map((x) => `${x.method} ${x.path}`),
    [
      'POST /v1/conversations',
      'GET /v1/conversations',
      'GET /v1/conversations/conv%201',
      'DELETE /v1/conversations/c1',
      'GET /v1/conversations/c1/items',
      'POST /v1/conversations/c1/items',
      'DELETE /v1/conversations/c1/items',
      'POST /v1/conversations/c1/compact',
      'POST /v1/conversations/c1/turns/t1/close',
    ],
  );
  assert.deepEqual(calls[5].options?.body, { items: [{ role: 'user' }], turn_id: 't1', end_user: 'u1' });
  assert.deepEqual(calls[1].options?.query, { limit: 10 });
});

test('memory binding routes', async () => {
  const calls: Call[] = [];
  const m = new MemoryBindingsResource(fakeTransport(calls));
  await m.list();
  await m.create({ memory_id: 'm1' });
  await m.preview({ memory_id: 'm1' });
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
