import { test } from "node:test";
import assert from "node:assert/strict";
import {
  supportsParameter,
  getParameterError,
  buildSpendTrendQuery,
  type UsageEventParameterFields,
  type UsageFilterSource,
} from "../src/parameters";

test("supportsParameter reads supported_parameters", () => {
  const model = { id: "openai/gpt-4o-mini", supported_parameters: ["temperature", "top_p"] };
  assert.equal(supportsParameter(model, "temperature"), true);
  assert.equal(supportsParameter(model, "dimensions"), false);
});

test("supportsParameter returns undefined when the list is not published", () => {
  assert.equal(supportsParameter({}, "temperature"), undefined);
  assert.equal(supportsParameter({ supported_parameters: null }, "temperature"), undefined);
  assert.equal(supportsParameter(undefined, "temperature"), undefined);
});

test("getParameterError reads from a full error body and from a detail", () => {
  const pe = { param: "temperature" };
  assert.deepEqual(getParameterError({ error: { message: "x", parameter_error: pe } }), pe);
  assert.deepEqual(getParameterError({ message: "x", parameter_error: pe }), pe);
});

test("getParameterError returns null when absent or malformed", () => {
  assert.equal(getParameterError({ error: { message: "x" } }), null);
  assert.equal(getParameterError({ error: { parameter_error: null } }), null);
  assert.equal(getParameterError({ error: { parameter_error: ["a"] } }), null);
  assert.equal(getParameterError(null), null);
  assert.equal(getParameterError("oops"), null);
});

test("usage event fields are optional and nullable", () => {
  const a: UsageEventParameterFields = {};
  const b: UsageEventParameterFields = { error_param: "top_p", error_param_reason: "value_not_supported", source: "unknown" };
  const c: UsageEventParameterFields = { error_param: null, error_param_reason: null };
  assert.ok(a && b && c);
  const f: UsageFilterSource = { source: "openai-sdk-python" };
  assert.equal(f.source, "openai-sdk-python");
});

test("buildSpendTrendQuery includes tag and skips unset values", () => {
  assert.equal(buildSpendTrendQuery({ tag: "prod" }), "?tag=prod");
  assert.equal(buildSpendTrendQuery({ tag: undefined }), "");
  assert.equal(buildSpendTrendQuery(), "");
  assert.equal(buildSpendTrendQuery({ tag: "a b" }), "?tag=a+b");
});
