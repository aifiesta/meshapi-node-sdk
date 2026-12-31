import { test } from "node:test";
import assert from "node:assert/strict";
import { getParameterError, supportsParameter } from "../src/parameters.js";

test("supportsParameter reads a published list", () => {
  const model = { id: "openai/gpt-4o-mini", supported_parameters: ["temperature", "top_p"] };
  assert.equal(supportsParameter(model, "top_p"), true);
  assert.equal(supportsParameter(model, "seed"), false);
});

test("supportsParameter returns null when the list is unknown", () => {
  assert.equal(supportsParameter({ supported_parameters: null }, "top_p"), null);
  assert.equal(supportsParameter({}, "top_p"), null);
  assert.equal(supportsParameter(undefined, "top_p"), null);
});

test("getParameterError parses both action types", () => {
  const body = {
    error: {
      message: "top_p is not supported",
      param: "top_p",
      parameter_error: {
        parameter: "top_p",
        reason: "parameter_not_supported",
        decided_by: "provider",
        confidence: "inferred",
        actions: [
          { type: "remove_parameter", parameter: "top_p" },
          { type: "use_provider", provider: "openai" },
          { type: "something_new" },
        ],
      },
    },
  };
  assert.deepEqual(getParameterError(body), {
    parameter: "top_p",
    reason: "parameter_not_supported",
    decided_by: "provider",
    confidence: "inferred",
    actions: [
      { type: "remove_parameter", parameter: "top_p" },
      { type: "use_provider", provider: "openai" },
    ],
  });
});

test("getParameterError returns null without a block", () => {
  assert.equal(getParameterError({ error: { message: "bad" } }), null);
  assert.equal(getParameterError(null), null);
  assert.equal(getParameterError("oops"), null);
});
