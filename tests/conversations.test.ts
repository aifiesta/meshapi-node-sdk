import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ConversationsResource } from '../src/resources/conversations.js';
import { MemoryBindingsResource } from '../src/resources/memoryBindings.js';

type Call = { method: string; path: string; opts?: { body?: unknown; query?: unknown } };

function fakeHttp() {
  const calls: Call[] = [];
  const http = {
    request: async (method: string, path: string, opts?: Call['opts']) => {
      calls.push({ method, path, opts });
      return { data: [] };
    },
  };
  return { http: http as any, calls };
}

test('conversations routes', async () => {
  const { http, calls } = fakeHttp();
  const c = new ConversationsResource(http);
  await c.create({});
  await c.list({ limit: 5 });
  await c.retrieve('conv 1');
  await c.delete('conv_1');
  await c.listItems('conv_1');
  await c.addItems('conv_1', { items: [] });
  await c.deleteItems('conv_1');
  await c.compact('conv_1');
  await c.closeTurn('conv_1', 'turn/1');
  assert.deepEqual(calls.map((x) => `${x.method} ${x.path}`), [
    'POST /v1/conversations',
    'GET /v1/conversations',
    'GET /v1/conversations/conv%201',
    'DELETE /v1/conversations/conv_1',
    'GET /v1/conversations/conv_1/items',
    'POST /v1/conversations/conv_1/items',
    'DELETE /v1/conversations/conv_1/items',
    'POST /v1/conversations/conv_1/compact',
    'POST /v1/conversations/conv_1/turns/turn%2F1/close',
  ]);
  assert.deepEqual(calls[1].opts?.query, { limit: 5 });
});

test('conversations require ids', () => {
  const { http } = fakeHttp();
  const c = new ConversationsResource(http);
  assert.throws(() => c.retrieve(''));
});

test('memory bindings routes', async () => {
  const { http, calls } = fakeHttp();
  const m = new MemoryBindingsResource(http);
  await m.list();
  await m.create({});
  await m.preview({});
  await m.delete('b_1');
  await m.copyToOrg('my-memory');
  assert.deepEqual(calls.map((x) => `${x.method} ${x.path}`), [
    'GET /v1/memories/bindings',
    'POST /v1/memories/bindings',
    'POST /v1/memories/bindings/preview',
    'DELETE /v1/memories/bindings/b_1',
    'POST /v1/memories/my-memory/copy-to-org',
  ]);
});
