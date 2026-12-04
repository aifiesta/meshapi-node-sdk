import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  appendTagParams,
  getParameterError,
  supportsParameter,
  tagQueryValues,
  type ParameterError,
} from '../src/parameters.js';

const block: ParameterError = {
  parameter: 'top_p',
  reason: 'parameter_not_supported',
  decided_by: 'provider',
  confidence: 'inferred',
  actions: [
    { type: 'remove_parameter', parameter: 'top_p' },
    { type: 'use_provider', provider: 'anthropic' },
  ],
};

test('getParameterError reads the block from an error body', () => {
  const body = { error: { code: 'unprocessable_entity', param: 'top_p', parameter_error: block } };
  assert.deepEqual(getParameterError(body), block);
  assert.deepEqual(getParameterError({ body }), block);
});

test('getParameterError returns null when absent or null', () => {
  assert.equal(getParameterError({ error: { code: 'x', parameter_error: null } }), null);
  assert.equal(getParameterError(undefined), null);
  assert.equal(getParameterError('oops'), null);
});

test('actions discriminate on type', () => {
  const names = (block.actions ?? []).map((a) => (a.type === 'use_provider' ? a.provider : a.parameter));
  assert.deepEqual(names, ['top_p', 'anthropic']);
});

test('supportsParameter handles published and missing lists', () => {
  assert.equal(supportsParameter({ supported_parameters: ['temperature'] }, 'temperature'), true);
  assert.equal(supportsParameter({ supported_parameters: ['temperature'] }, 'top_p'), false);
  assert.equal(supportsParameter({ supported_parameters: null }, 'top_p'), null);
  assert.equal(supportsParameter({}, 'top_p'), null);
});

test('tag filters serialise as repeated tag params', () => {
  assert.deepEqual(tagQueryValues({ env: 'prod', team: 'search' }), ['env=prod', 'team=search']);
  assert.deepEqual(tagQueryValues([['env', 'prod']]), ['env=prod']);
  assert.deepEqual(tagQueryValues(undefined), []);
  const params = appendTagParams(new URLSearchParams(), { env: 'prod', team: 'search' });
  assert.equal(params.toString(), 'tag=env%3Dprod&tag=team%3Dsearch');
  assert.throws(() => tagQueryValues({ '': 'x' }));
});
