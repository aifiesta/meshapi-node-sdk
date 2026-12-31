import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSpendTrendQuery,
  supportsParameter,
  type ErrorDetailParameterFields,
  type UsageEventSourceFields,
  type UsageFilterSourceFields,
} from '../src/usage-params.js';

test('buildSpendTrendQuery adds tag', () => {
  assert.equal(buildSpendTrendQuery({ tag: 'prod' }), '?tag=prod');
});

test('buildSpendTrendQuery skips unset values', () => {
  assert.equal(buildSpendTrendQuery({ tag: undefined }), '');
  assert.equal(buildSpendTrendQuery(), '');
});

test('supportsParameter reads supported_parameters', () => {
  const model = { supported_parameters: ['temperature', 'tools'] };
  assert.equal(supportsParameter(model, 'tools'), true);
  assert.equal(supportsParameter(model, 'seed'), false);
  assert.equal(supportsParameter({}, 'tools'), undefined);
});

test('usage source fields round-trip through JSON', () => {
  const event: UsageEventSourceFields = JSON.parse('{"source":"openai-sdk-python"}');
  assert.equal(event.source, 'openai-sdk-python');
  const filter: UsageFilterSourceFields = { source: 'unknown' };
  assert.equal(JSON.parse(JSON.stringify(filter)).source, 'unknown');
});

test('error parameter_error is optional', () => {
  const detail: ErrorDetailParameterFields = JSON.parse('{"parameter_error":{"param":"seed"}}');
  assert.deepEqual(detail.parameter_error, { param: 'seed' });
  const empty: ErrorDetailParameterFields = {};
  assert.equal(empty.parameter_error, undefined);
});
