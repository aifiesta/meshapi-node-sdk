/**
 * `GET /v1/usage/spend-trend` query helpers.
 *
 * `tag` filters the trend to requests carrying every given `key=value` pair
 * (AND across pairs). The API returns 422 when request tagging is not enabled
 * for your org, so a tag filter never yields a silently unfiltered chart.
 */

/** A tag filter: an object of key/value pairs or a list of `[key, value]` tuples. */
export type TagFilter = Record<string, string> | ReadonlyArray<readonly [string, string]>;

/** Query parameters for `GET /v1/usage/spend-trend`. */
export interface SpendTrendParams {
  /** Only count requests tagged with every given `key=value` pair. */
  tag?: TagFilter;
  /** Other query parameters are passed through unchanged. */
  [key: string]: string | number | boolean | TagFilter | undefined;
}

/** Minimal transport the resource needs. */
export interface UsageTransport {
  get<T>(path: string, query?: URLSearchParams): Promise<T>;
}

function tagPairs(tag: TagFilter): Array<[string, string]> {
  const pairs: Array<[string, string]> = Array.isArray(tag)
    ? (tag as ReadonlyArray<readonly [string, string]>).map(([k, v]) => [k, v])
    : Object.entries(tag as Record<string, string>);
  for (const [key] of pairs) {
    if (!key || key.includes("=")) {
      throw new TypeError(`Invalid tag key: ${JSON.stringify(key)}`);
    }
  }
  return pairs;
}

/**
 * Build the query string for `GET /v1/usage/spend-trend`.
 * Each tag pair becomes a repeated `tag=key=value` parameter.
 */
export function buildSpendTrendQuery(params: SpendTrendParams = {}): URLSearchParams {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    if (value === undefined || name === "tag") continue;
    query.append(name, String(value));
  }
  if (params.tag !== undefined) {
    for (const [key, value] of tagPairs(params.tag)) {
      query.append("tag", `${key}=${value}`);
    }
  }
  return query;
}

/** Usage endpoints. */
export class UsageResource {
  constructor(private readonly http: UsageTransport) {}

  /**
   * Get spend over time, optionally filtered by request tags.
   *
   * @example
   * ```ts
   * const trend = await usage.spendTrend({ tag: { team: "search" } });
   * ```
   */
  spendTrend<T = unknown>(params: SpendTrendParams = {}): Promise<T> {
    return this.http.get<T>("/v1/usage/spend-trend", buildSpendTrendQuery(params));
  }
}
