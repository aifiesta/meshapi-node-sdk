import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ConversationsResource } from '../src/resources/conversations.js';
import type { ResourceRequestOptions, ResourceTransport } from '../src/resources/conversations.js';
import { MemoryBindingsResource } from '../src/resources/memoryBindings.js';

interface Call { method: string; path: string; options?: ResourceRequestOptions }

function fakeTransport(): { http: ResourceTransport; calls: Call[] } {
  const calls: Call[] = [];
  const http: ResourceTransport = {
    async request<T>(method: string, path: string, options?: ResourceRequestOptions): Promise<T> {
      calls.push({ method, path, options });
      return { id: 'x' } as unknown as T;
    },
  };
  return { http, calls };
}

test('conversations map to the right routes', async () => {
  const { http, calls } = fakeTransport();
  const c = new ConversationsResource(http);
  await c.create();
  await c.list({ limit: 10 });
  await c.retrieve('conv_1');
  await c.delete('conv_1');
  await c.compact('conv_1');
  await c.closeTurn('conv_1', 'turn/1');
  assert.deepEqual(calls.map((x) => `${x.method} ${x.path}`), [
    'POST /v1/conversations',
    'GET /v1/conversations',
    'GET /v1/conversations/conv_1',
    'DELETE /v1/conversations/conv_1',
    'POST /v1/conversations/conv_1/compact',
    'POST /v1/conversations/conv_1/turns/turn%2F1/close',
  ]);
  assert.deepEqual(calls[1].options?.query, { limit: 10 });
});

test('conversation items map to the right routes', async () => {
  const { http, calls } = fakeTransport();
  const c = new ConversationsResource(http);
  await c.items.add('conv_1', { items: [{ role: 'user', content: 'hi' }], turn_id: 't1' });
  await c.items.list('conv_1');
  await c.items.delete('conv_1');
  assert.equal(calls[0].path, '/v1/conversations/conv_1/items');
  assert.deepEqual(calls[0].options?.body, { items: [{ role: 'user', content: 'hi' }], turn_id: 't1' });
  assert.equal(calls[1].method, 'GET');
  assert.equal(calls[2].method, 'DELETE');
});

test('empty ids are rejected before any request', () => {
  const { http, calls } = fakeTransport();
  const c = new ConversationsResource(http);
  assert.throws(() => c.retrieve(''), TypeError);
  assert.equal(calls.length, 0);
});

test('memory bindings map to the right routes', async () => {
  const { http, calls } = fakeTransport();
  const m = new MemoryBindingsResource(http);
  await m.create({ memory_id: 'm1' });
  await m.preview({ memory_id: 'm1' });
  await m.list();
  await m.delete('b1');
  await m.copyToOrg('my-memory');
  assert.deepEqual(calls.map((x) => `${x.method} ${x.path}`), [
    'POST /v1/memories/bindings',
    'POST /v1/memories/bindings/preview',
    'GET /v1/memories/bindings',
    'DELETE /v1/memories/bindings/b1',
    'POST /v1/memories/my-memory/copy-to-org',
  ]);
});
