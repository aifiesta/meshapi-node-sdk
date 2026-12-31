import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ConversationsResource } from '../src/resources/conversations';
import type { HttpClient } from '../src/http';

interface Call {
  method: string;
  path: string;
  options?: { body?: unknown };
}

function fakeHttp(): { http: HttpClient; calls: Call[] } {
  const calls: Call[] = [];
  const http = {
    request: async (method: string, path: string, options?: { body?: unknown }) => {
      calls.push({ method, path, options });
      return { id: 'conv_1' };
    },
  } as unknown as HttpClient;
  return { http, calls };
}

test('create posts to /v1/conversations', async () => {
  const { http, calls } = fakeHttp();
  const res = await new ConversationsResource(http).create({ metadata: { a: 1 } });
  assert.equal(res.id, 'conv_1');
  assert.equal(calls[0].method, 'POST');
  assert.equal(calls[0].path, '/v1/conversations');
  assert.deepEqual(calls[0].options?.body, { metadata: { a: 1 } });
});

test('list, retrieve and delete use the right routes', async () => {
  const { http, calls } = fakeHttp();
  const c = new ConversationsResource(http);
  await c.list();
  await c.retrieve('conv_1');
  await c.delete('conv_1');
  assert.deepEqual(
    calls.map((x) => `${x.method} ${x.path}`),
    ['GET /v1/conversations', 'GET /v1/conversations/conv_1', 'DELETE /v1/conversations/conv_1'],
  );
});

test('item routes', async () => {
  const { http, calls } = fakeHttp();
  const c = new ConversationsResource(http);
  await c.listItems('conv_1');
  await c.createItems('conv_1', { items: [] });
  await c.deleteItems('conv_1');
  assert.deepEqual(
    calls.map((x) => `${x.method} ${x.path}`),
    [
      'GET /v1/conversations/conv_1/items',
      'POST /v1/conversations/conv_1/items',
      'DELETE /v1/conversations/conv_1/items',
    ],
  );
  assert.deepEqual(calls[1].options?.body, { items: [] });
});

test('compact and closeTurn', async () => {
  const { http, calls } = fakeHttp();
  const c = new ConversationsResource(http);
  await c.compact('conv_1');
  await c.closeTurn('conv_1', 'turn_9');
  assert.equal(calls[0].path, '/v1/conversations/conv_1/compact');
  assert.equal(calls[1].method, 'POST');
  assert.equal(calls[1].path, '/v1/conversations/conv_1/turns/turn_9/close');
});

test('path segments are encoded and must be non-empty', async () => {
  const { http, calls } = fakeHttp();
  const c = new ConversationsResource(http);
  await c.retrieve('a/b');
  assert.equal(calls[0].path, '/v1/conversations/a%2Fb');
  assert.throws(() => c.retrieve(''), TypeError);
});
