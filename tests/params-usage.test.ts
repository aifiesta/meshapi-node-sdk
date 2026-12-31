import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { ErrorDetail, ModelOut, ModelProviderOut, UsageEventOut, UsageFilter } from '../src/types';
import type { ParameterError } from '../src/types.params-usage';

test('ModelOut and ModelProviderOut accept supported_parameters', () => {
  const model = JSON.parse('{"supported_parameters":["temperature","tools"]}') as Partial<ModelOut>;
  assert.deepEqual(model.supported_parameters, ['temperature', 'tools']);
  const provider = JSON.parse('{"supported_parameters":null}') as Partial<ModelProviderOut>;
  assert.equal(provider.supported_parameters, null);
});

test('ErrorDetail carries parameter_error', () => {
  const detail = JSON.parse('{"parameter_error":{"param":"reasoning_effort","reason":"parameter_not_supported"}}') as Partial<ErrorDetail>;
  const pe = detail.parameter_error as ParameterError;
  assert.equal(pe.param, 'reasoning_effort');
  assert.equal(pe.reason, 'parameter_not_supported');
});

test('UsageEventOut carries error_param, error_param_reason and source', () => {
  const ev = JSON.parse('{"error_param":"dimensions","error_param_reason":"value_not_supported","source":"unknown"}') as Partial<UsageEventOut>;
  assert.equal(ev.error_param, 'dimensions');
  assert.equal(ev.error_param_reason, 'value_not_supported');
  assert.equal(ev.source, 'unknown');
});

test('UsageFilter accepts source', () => {
  const filter: Partial<UsageFilter> = { source: 'openai-sdk-python' };
  assert.equal(JSON.parse(JSON.stringify(filter)).source, 'openai-sdk-python');
});
