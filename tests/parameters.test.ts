import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  appendTagFilters,
  buildSpendTrendTagQuery,
  getParameterError,
  supportsParameter,
} from '../src/parameters.js';

test('supportsParameter distinguishes unknown from unsupported', () => {
  assert.equal(supportsParameter({ supported_parameters: null }, 'top_p'), undefined);
  assert.equal(supportsParameter({}, 'top_p'), undefined);
  assert.equal(supportsParameter({ supported_parameters: ['temperature'] }, 'top_p'), false);
  assert.equal(supportsParameter({ supported_parameters: ['top_p'] }, 'top_p'), true);
});

test('getParameterError reads the block from an error body', () => {
  const body = {
    error: {
      message: 'Unsupported parameter',
      param: 'top_p',
      parameter_error: {
        parameter: 'top_p',
        reason: 'parameter_not_supported',
        decided_by: 'provider',
        confidence: 'inferred',
        actions: [
          { type: 'remove_parameter', parameter: 'top_p' },
          { type: 'use_provider', provider: 'anthropic' },
        ],
      },
    },
  };
  const pe = getParameterError(body);
  assert.ok(pe);
  assert.equal(pe.parameter, 'top_p');
  assert.equal(pe.actions?.length, 2);
  const action = pe.actions?.[1];
  assert.ok(action && action.type === 'use_provider');
  assert.equal(action.provider, 'anthropic');
});

test('getParameterError reads the block from an error object with a body', () => {
  const err = { status: 400, body: { error: { parameter_error: { parameter: 'n', reason: 'value_not_supported' } } } };
  assert.equal(getParameterError(err)?.reason, 'value_not_supported');
});

test('getParameterError returns undefined when absent or malformed', () => {
  assert.equal(getParameterError({ error: { message: 'x' } }), undefined);
  assert.equal(getParameterError({ error: { parameter_error: { reason: 'x' } } }), undefined);
  assert.equal(getParameterError(null), undefined);
});

test('buildSpendTrendTagQuery repeats tag per pair', () => {
  const q = buildSpendTrendTagQuery({ team: 'search', env: 'prod' });
  const params = new URLSearchParams(q);
  assert.deepEqual(params.getAll('tag'), ['team=search', 'env=prod']);
});

test('appendTagFilters accepts pairs and rejects invalid keys', () => {
  const params = appendTagFilters(new URLSearchParams('days=7'), [['env', 'a=b']]);
  assert.deepEqual(params.getAll('tag'), ['env=a=b']);
  assert.throws(() => buildSpendTrendTagQuery({ '': 'x' }));
  assert.throws(() => buildSpendTrendTagQuery([['a=b', 'x']]));
});
