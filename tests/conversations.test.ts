import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ConversationsResource } from '../src/resources/conversations.js';
import { MemoriesResource } from '../src/resources/memories.js';

function fakeTransport() {
  const calls: Array<{ method: string; path: string; body?: unknown; query?: unknown }> = [];
  return {
    calls,
    async request<T>(opts: { method: 'GET' | 'POST' | 'DELETE'; path: string; body?: unknown; query?: Record<string, string | number | boolean | undefined> }): Promise<T> {
      calls.push(opts);
      return { id: 'x' } as T;
    },
  };
}

test('conversations routes', async () => {
  const t = fakeTransport();
  const c = new ConversationsResource(t);
  await c.list();
  await c.create({});
  await c.retrieve('conv 1');
  await c.delete('c1');
  await c.compact('c1');
  await c.closeTurn('c1', 't1');
  await c.items.list('c1');
  await c.items.create('c1', { items: [] });
  await c.items.delete('c1');
  assert.deepEqual(
    t.calls.map((x) => `${x.method} ${x.path}`),
    [
      'GET /v1/conversations',
      'POST /v1/conversations',
      'GET /v1/conversations/conv%201',
      'DELETE /v1/conversations/c1',
      'POST /v1/conversations/c1/compact',
      'POST /v1/conversations/c1/turns/t1/close',
      'GET /v1/conversations/c1/items',
      'POST /v1/conversations/c1/items',
      'DELETE /v1/conversations/c1/items',
    ],
  );
});

test('conversations rejects empty id', () => {
  const c = new ConversationsResource(fakeTransport());
  assert.throws(() => c.retrieve(''), /conversationId is required/);
});

test('memory bindings routes', async () => {
  const t = fakeTransport();
  const m = new MemoriesResource(t);
  await m.bindings.list();
  await m.bindings.create({});
  await m.bindings.preview({});
  await m.bindings.delete('b1');
  await m.copyToOrg('my-memory');
  assert.deepEqual(
    t.calls.map((x) => `${x.method} ${x.path}`),
    [
      'GET /v1/memories/bindings',
      'POST /v1/memories/bindings',
      'POST /v1/memories/bindings/preview',
      'DELETE /v1/memories/bindings/b1',
      'POST /v1/memories/my-memory/copy-to-org',
    ],
  );
});
