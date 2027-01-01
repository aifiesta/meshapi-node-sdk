import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { AdjustedParameter, VideoSubmitResponse } from '../src/types';

// `adjusted_parameters` is optional on the submit response. It lists each
// named parameter tier the gateway served differently from what was requested.

test('VideoSubmitResponse accepts adjusted_parameters with name/requested/served', () => {
  const adjusted: AdjustedParameter = { name: 'resolution', requested: '360p', served: '720p' };
  const body = { adjusted_parameters: [adjusted] } as unknown as VideoSubmitResponse;
  const parsed = JSON.parse(JSON.stringify(body)) as VideoSubmitResponse;
  assert.ok(Array.isArray(parsed.adjusted_parameters));
  assert.equal(parsed.adjusted_parameters?.length, 1);
  const first = parsed.adjusted_parameters![0];
  assert.equal(first.name, 'resolution');
  assert.equal(first.requested, '360p');
  assert.equal(first.served, '720p');
});

test('VideoSubmitResponse without adjusted_parameters stays valid', () => {
  const parsed = JSON.parse('{}') as VideoSubmitResponse;
  assert.equal(parsed.adjusted_parameters, undefined);
});
