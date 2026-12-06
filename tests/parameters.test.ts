import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildTagQuery,
  getParameterError,
  supportsParameter,
} from "../src/parameters";

test("supportsParameter reads supported_parameters", () => {
  const model = { id: "openai/gpt-4o-mini", supported_parameters: ["temperature", "top_p"] };
  assert.equal(supportsParameter(model, "temperature"), true);
  assert.equal(supportsParameter(model, "audio"), false);
});

test("supportsParameter returns undefined for null or missing lists", () => {
  assert.equal(supportsParameter({ supported_parameters: null }, "temperature"), undefined);
  assert.equal(supportsParameter({}, "temperature"), undefined);
  assert.equal(supportsParameter(undefined, "temperature"), undefined);
});

test("getParameterError reads from the envelope and the bare error", () => {
  const pe = { parameter: "top_p" };
  assert.deepEqual(getParameterError({ error: { message: "x", parameter_error: pe } }), pe);
  assert.deepEqual(getParameterError({ message: "x", parameter_error: pe }), pe);
  assert.equal(getParameterError({ error: { message: "x" } }), undefined);
  assert.equal(getParameterError(null), undefined);
  assert.equal(getParameterError({ error: { parameter_error: ["bad"] } }), undefined);
});

test("buildTagQuery produces one key=value per pair", () => {
  assert.deepEqual(buildTagQuery({ team: "search", env: "prod" }), ["team=search", "env=prod"]);
  assert.deepEqual(buildTagQuery(undefined), []);
  const qs = new URLSearchParams();
  for (const v of buildTagQuery({ team: "search" })) qs.append("tag", v);
  assert.equal(qs.toString(), "tag=team%3Dsearch");
});

test("buildTagQuery rejects empty keys", () => {
  assert.throws(() => buildTagQuery({ "": "x" }), TypeError);
});
