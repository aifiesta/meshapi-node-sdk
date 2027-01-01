import { test } from "node:test";
import assert from "node:assert/strict";
import {
  getAdjustedParameters,
  findAdjustedParameter,
  type VideoSubmitResponseAdjustments,
} from "../src/resources/video-adjusted-parameters.ts";

test("reads adjusted_parameters from a submit response", () => {
  const response: VideoSubmitResponseAdjustments = {
    adjusted_parameters: [{ name: "resolution", requested: "360p", served: "720p" }],
  };
  const list = getAdjustedParameters(response);
  assert.equal(list.length, 1);
  assert.deepEqual(list[0], { name: "resolution", requested: "360p", served: "720p" });
});

test("returns an empty list when the field is absent or null", () => {
  assert.deepEqual(getAdjustedParameters({}), []);
  assert.deepEqual(getAdjustedParameters({ adjusted_parameters: null }), []);
  assert.deepEqual(getAdjustedParameters(undefined), []);
});

test("finds one adjusted parameter by name", () => {
  const response: VideoSubmitResponseAdjustments = {
    adjusted_parameters: [{ name: "resolution", requested: "360p", served: "720p" }],
  };
  assert.equal(findAdjustedParameter(response, "resolution")?.served, "720p");
  assert.equal(findAdjustedParameter(response, "duration"), undefined);
});

test("parses adjusted_parameters from a JSON body", () => {
  const body = JSON.parse(
    '{"id":"vid_1","status":"queued","adjusted_parameters":[{"name":"resolution","requested":"360p","served":"720p"}]}',
  ) as VideoSubmitResponseAdjustments;
  assert.equal(getAdjustedParameters(body)[0]?.name, "resolution");
});
