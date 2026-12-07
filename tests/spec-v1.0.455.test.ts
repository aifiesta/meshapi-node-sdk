import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildSpendTrendQuery,
  type ErrorDetailParameterFields,
  type SupportedParametersFields,
  type UsageEventSourceFields,
  type UsageFilterSourceFields,
} from "../src/spec-additions";

test("spend-trend query carries the tag parameter", () => {
  assert.equal(buildSpendTrendQuery({ tag: "checkout" }), "?tag=checkout");
});

test("spend-trend query drops undefined values", () => {
  assert.equal(buildSpendTrendQuery({ tag: undefined }), "");
  assert.equal(buildSpendTrendQuery(), "");
});

test("spend-trend query encodes tag values", () => {
  assert.equal(buildSpendTrendQuery({ tag: "a b&c" }), "?tag=a+b%26c");
});

test("supported_parameters accepts a list or null", () => {
  const listed: SupportedParametersFields = JSON.parse(
    '{"supported_parameters":["temperature","top_p"]}',
  );
  assert.deepEqual(listed.supported_parameters, ["temperature", "top_p"]);
  const unknown: SupportedParametersFields = JSON.parse('{"supported_parameters":null}');
  assert.equal(unknown.supported_parameters, null);
});

test("usage event and filter carry source", () => {
  const event: UsageEventSourceFields = JSON.parse('{"source":"openai-sdk-python"}');
  assert.equal(event.source, "openai-sdk-python");
  const filter: UsageFilterSourceFields = { source: "unknown" };
  assert.equal(JSON.stringify(filter), '{"source":"unknown"}');
});

test("error detail carries parameter_error", () => {
  const detail: ErrorDetailParameterFields = JSON.parse(
    '{"parameter_error":{"param":"top_p"}}',
  );
  assert.deepEqual(detail.parameter_error, { param: "top_p" });
});
