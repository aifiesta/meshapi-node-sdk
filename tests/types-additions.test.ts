import { test } from 'node:test';
import assert from 'node:assert/strict';
import type {
  AnthropicToolTypeField,
  ChatCompletionRequestWebSearchFields,
  ErrorDetailParameterFields,
  ModelOutSupportedParametersField,
  ModelProviderOutSupportedParametersField,
  SpendTrendTagParam,
  UsageEventOutAdditions,
  UsageFilterSourceField,
} from '../src/types-additions';

test('web_search_options serialises with search_context_size only', () => {
  const body: ChatCompletionRequestWebSearchFields & { model: string } = {
    model: 'openai/gpt-4o-mini',
    web_search_options: { search_context_size: 'low' },
  };
  const parsed = JSON.parse(JSON.stringify(body));
  assert.deepEqual(parsed.web_search_options, { search_context_size: 'low' });
});

test('web_search_options is omitted when unset', () => {
  const body: ChatCompletionRequestWebSearchFields & { model: string } = {
    model: 'openai/gpt-4o-mini',
  };
  assert.equal('web_search_options' in JSON.parse(JSON.stringify(body)), false);
});

test('AnthropicTool accepts a type', () => {
  const tool: AnthropicToolTypeField & { name: string } = { name: 'web_search', type: 'web_search_20250305' };
  assert.equal(JSON.parse(JSON.stringify(tool)).type, 'web_search_20250305');
});

test('ErrorDetail parameter_error round-trips', () => {
  const raw = '{"parameter_error":{"param":"temperature"}}';
  const detail = JSON.parse(raw) as ErrorDetailParameterFields;
  assert.deepEqual(detail.parameter_error, { param: 'temperature' });
});

test('supported_parameters parse on models and providers', () => {
  const model = JSON.parse('{"supported_parameters":["temperature","tools"]}') as ModelOutSupportedParametersField;
  const provider = JSON.parse('{"supported_parameters":["temperature"]}') as ModelProviderOutSupportedParametersField;
  assert.deepEqual(model.supported_parameters, ['temperature', 'tools']);
  assert.deepEqual(provider.supported_parameters, ['temperature']);
});

test('usage event fields accept null', () => {
  const event = JSON.parse('{"error_param":null,"error_param_reason":null,"source":"sdk"}') as UsageEventOutAdditions;
  assert.equal(event.error_param, null);
  assert.equal(event.error_param_reason, null);
  assert.equal(event.source, 'sdk');
});

test('usage filter source and spend-trend tag build a query string', () => {
  const filter: UsageFilterSourceField & SpendTrendTagParam = { source: 'sdk', tag: 'prod' };
  const qs = new URLSearchParams(filter as Record<string, string>).toString();
  assert.equal(qs, 'source=sdk&tag=prod');
});
