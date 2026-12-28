import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ConversationsResource } from '../src/resources/conversations';
import { MemoriesResource } from '../src/resources/memories';

interface Call {
  method: string;
  path: string;
  options?: { body?: unknown; query?: unknown };
}

function fakeHttp() {
  const calls: Call[] = [];
  const http = {
    request: async (method: string, path: string, options?: Call['options']) => {
      calls.push({ method, path, options });
      return {};
    },
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { calls, http: http as any };
}

test('conversations: routes', async () => {
  const { calls, http } = fakeHttp();
  const c = new ConversationsResource(http);
  await c.create({});
  await c.list({ limit: 10 });
  await c.retrieve('conv_1');
  await c.delete('conv_1');
  await c.listItems('conv_1');
  await c.createItems('conv_1', { items: [] });
  await c.deleteItems('conv_1');
  await c.compact('conv_1');
  await c.closeTurn('conv_1', 'turn_1');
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
      'POST /v1/conversations/conv_1/turns/turn_1/close',
    ],
  );
  assert.deepEqual(calls[1].options?.query, { limit: 10 });
  assert.deepEqual(calls[5].options?.body, { items: [] });
});

test('conversations: encodes path segments and rejects empty ids', async () => {
  const { calls, http } = fakeHttp();
  const c = new ConversationsResource(http);
  await c.retrieve('a/b');
  assert.equal(calls[0].path, '/v1/conversations/a%2Fb');
  assert.throws(() => c.retrieve(''), TypeError);
  assert.throws(() => c.closeTurn('conv_1', ''), TypeError);
});

test('memories: binding and copy routes', async () => {
  const { calls, http } = fakeHttp();
  const m = new MemoriesResource(http);
  await m.listBindings();
  await m.createBinding({});
  await m.previewBinding({});
  await m.deleteBinding('bind_1');
  await m.copyToOrg('my-memory');
  assert.deepEqual(
    calls.map((x) => `${x.method} ${x.path}`),
    [
      'GET /v1/memories/bindings',
      'POST /v1/memories/bindings',
      'POST /v1/memories/bindings/preview',
      'DELETE /v1/memories/bindings/bind_1',
      'POST /v1/memories/my-memory/copy-to-org',
    ],
  );
  assert.throws(() => m.deleteBinding(''), TypeError);
});
