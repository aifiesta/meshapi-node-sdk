import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSpendTrendQuery, UsageResource } from "../src/resources/usage.js";

test("tag object becomes repeated tag=key=value params", () => {
  const q = buildSpendTrendQuery({ tag: { team: "search", env: "prod" } });
  assert.deepEqual(q.getAll("tag"), ["team=search", "env=prod"]);
});

test("tag tuples keep order and other params pass through", () => {
  const q = buildSpendTrendQuery({ days: 7, tag: [["team", "a"], ["team", "b"]] });
  assert.equal(q.get("days"), "7");
  assert.deepEqual(q.getAll("tag"), ["team=a", "team=b"]);
});

test("no tag means no tag param", () => {
  assert.equal(buildSpendTrendQuery().has("tag"), false);
});

test("invalid tag keys are rejected", () => {
  assert.throws(() => buildSpendTrendQuery({ tag: { "": "x" } }), TypeError);
  assert.throws(() => buildSpendTrendQuery({ tag: { "a=b": "x" } }), TypeError);
});

test("spendTrend calls GET /v1/usage/spend-trend with the query", async () => {
  const calls: Array<[string, string]> = [];
  const usage = new UsageResource({
    async get<T>(path: string, query?: URLSearchParams): Promise<T> {
      calls.push([path, query?.toString() ?? ""]);
      return {} as T;
    },
  });
  await usage.spendTrend({ tag: { team: "search" } });
  assert.deepEqual(calls, [["/v1/usage/spend-trend", "tag=team%3Dsearch"]]);
});
