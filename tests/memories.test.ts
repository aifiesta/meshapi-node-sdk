import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { HttpClient } from '../src/http.js';
import { MemoriesResource } from '../src/resources/memories.js';

interface Call {
  method: string;
  path: string;
  body?: unknown;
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

test('memories: bindings and copyToOrg hit the right paths', async () => {
  const { http, calls } = fakeHttp();
  const m = new MemoriesResource(http);
  await m.bindings.create({});
  await m.bindings.list();
  await m.bindings.preview({});
  await m.bindings.delete('bind_1');
  await m.copyToOrg('my-memory');
  assert.deepEqual(
    calls.map((x) => [x.method, x.path]),
    [
      ['POST', '/v1/memories/bindings'],
      ['GET', '/v1/memories/bindings'],
      ['POST', '/v1/memories/bindings/preview'],
      ['DELETE', '/v1/memories/bindings/bind_1'],
      ['POST', '/v1/memories/my-memory/copy-to-org'],
    ],
  );
});
