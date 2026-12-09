import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { ParameterErrorDetail } from '../src/types-v1_0_460';
import '../src/types-v1_0_460';

test('ParameterErrorDetail accepts param and reason', () => {
  const detail: ParameterErrorDetail = { param: 'temperature', reason: 'value_not_supported' };
  assert.equal(detail.param, 'temperature');
  assert.equal(detail.reason, 'value_not_supported');
});

test('ParameterErrorDetail tolerates unknown extra keys', () => {
  const detail: ParameterErrorDetail = { param: 'top_p', reason: 'parameter_not_supported', extra: 1 };
  assert.equal(detail.extra, 1);
});

test('usage event error fields are nullable', () => {
  const row: { error_param?: string | null; error_param_reason?: string | null; source?: string } = {
    error_param: null,
    error_param_reason: null,
    source: 'unknown',
  };
  assert.equal(row.error_param, null);
  assert.equal(row.source, 'unknown');
});

test('supported_parameters is a string list or null', () => {
  const model: { supported_parameters?: string[] | null } = { supported_parameters: ['temperature', 'max_tokens'] };
  assert.deepEqual(model.supported_parameters, ['temperature', 'max_tokens']);
  const unpublished: { supported_parameters?: string[] | null } = { supported_parameters: null };
  assert.equal(unpublished.supported_parameters, null);
});
