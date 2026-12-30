import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { HttpClient } from '../src/http.js';
import { ConversationsResource } from '../src/resources/conversations.js';

interface Call {
  method: string;
  path: string;
  body?: unknown;
  query?: unknown;
}

function fakeHttp(): { http: HttpClient; calls: Call[] } {
  const calls: Call[] = [];
  const http = {
    async request(opts: Call) {
      calls.push(opts);
      return {};
    },
  } as unknown as HttpClient;
  return { http, calls };
}

test('conversations: create/list/retrieve/delete hit the right paths', async () => {
  const { http, calls } = fakeHttp();
  const c = new ConversationsResource(http);
  await c.create({});
  await c.list({ limit: 10 });
  await c.retrieve('conv_1');
  await c.delete('conv_1');
  assert.deepEqual(
    calls.map((x) => [x.method, x.path]),
    [
      ['POST', '/v1/conversations'],
      ['GET', '/v1/conversations'],
      ['GET', '/v1/conversations/conv_1'],
      ['DELETE', '/v1/conversations/conv_1'],
    ],
  );
  assert.deepEqual(calls[1].query, { limit: 10 });
});

test('conversations: items, compact and closeTurn', async () => {
  const { http, calls } = fakeHttp();
  const c = new ConversationsResource(http);
  await c.items.create('conv_1', { items: [] });
  await c.items.list('conv_1');
  await c.items.delete('conv_1');
  await c.compact('conv_1');
  await c.closeTurn('conv_1', 'turn/2');
  assert.deepEqual(
    calls.map((x) => [x.method, x.path]),
    [
      ['POST', '/v1/conversations/conv_1/items'],
      ['GET', '/v1/conversations/conv_1/items'],
      ['DELETE', '/v1/conversations/conv_1/items'],
      ['POST', '/v1/conversations/conv_1/compact'],
      ['POST', '/v1/conversations/conv_1/turns/turn%2F2/close'],
    ],
  );
});

test('conversations: empty id is rejected before any request', () => {
  const { http, calls } = fakeHttp();
  const c = new ConversationsResource(http);
  assert.throws(() => c.retrieve(''), TypeError);
  assert.equal(calls.length, 0);
});
