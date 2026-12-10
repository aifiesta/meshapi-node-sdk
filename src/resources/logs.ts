import type { HttpClient } from "../http.js";

// ---------------------------------------------------------------------------
// Usage logs (Loki-compatible) types
// ---------------------------------------------------------------------------

/** Sort order for log lines returned by `query` and `queryRange`. */
export type LokiDirection = "forward" | "backward";

/** Envelope returned by every Loki-compatible endpoint. */
export interface LokiResponse<T = unknown> {
  status: string;
  data: T;
  [key: string]: unknown;
}

/** Shared time-window parameters. Times are RFC 3339 strings or Unix epoch values. */
export interface LokiTimeRangeParams {
  start?: string | number;
  end?: string | number;
  since?: string;
}

/** Parameters for `GET /v1/logs/usage/loki/api/v1/query`. */
export interface UsageLogsQueryParams {
  query: string;
  limit?: number;
  time?: string | number;
  direction?: LokiDirection;
}

/** Parameters for `GET /v1/logs/usage/loki/api/v1/query_range`. */
export interface UsageLogsQueryRangeParams extends LokiTimeRangeParams {
  query: string;
  limit?: number;
  step?: string | number;
  interval?: string | number;
  direction?: LokiDirection;
}

/** Parameters for label and detected-label lookups. */
export interface UsageLogsLabelParams extends LokiTimeRangeParams {
  query?: string;
}

/** Parameters for `GET /v1/logs/usage/loki/api/v1/series`. */
export interface UsageLogsSeriesParams extends LokiTimeRangeParams {
  /** One or more stream selectors, sent as repeated `match[]` values. */
  match: string | string[];
}

/** Parameters for detected-field lookups. */
export interface UsageLogsDetectedFieldsParams extends LokiTimeRangeParams {
  query?: string;
  limit?: number;
  line_limit?: number;
}

/** Parameters for `GET /v1/logs/usage/loki/api/v1/format_query`. */
export interface UsageLogsFormatQueryParams {
  query: string;
}

/** Parameters for index stats and volume endpoints. */
export interface UsageLogsIndexParams extends LokiTimeRangeParams {
  query: string;
  limit?: number;
  step?: string | number;
  targetLabels?: string;
  aggregateBy?: string;
}

/** Parameters for `GET /v1/logs/usage/loki/api/v1/patterns`. */
export interface UsageLogsPatternsParams extends LokiTimeRangeParams {
  query: string;
  step?: string | number;
}

type QueryValue = string | number | boolean | undefined | null | Array<string | number>;

const BASE = "/v1/logs/usage/loki/api/v1";

function buildPath(path: string, params?: Record<string, QueryValue>): string {
  if (!params) return path;
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) {
      for (const v of value) search.append(key, String(v));
    } else {
      search.append(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `${path}?${qs}` : path;
}

/**
 * Loki-compatible read API over usage records.
 *
 * Each served request produces one `usage_event` record carrying the requested and
 * served model, token counts, cost, status, the customer-facing error code, tags and
 * request id. Records join the request logs on `request_id`. Requires an API key with
 * the `logs:read` permission.
 *
 * @example
 * ```ts
 * const res = await client.usageLogs.queryRange({
 *   query: '{service="usage"}',
 *   since: "1h",
 *   limit: 100,
 * });
 * ```
 */
export class UsageLogsResource {
  constructor(private readonly http: HttpClient) {}

  private get<T>(path: string, params?: object): Promise<T> {
    return this.http.get<T>(buildPath(`${BASE}${path}`, params as Record<string, QueryValue> | undefined));
  }

  /** Runs an instant LogQL query. `GET /v1/logs/usage/loki/api/v1/query` */
  query(params: UsageLogsQueryParams): Promise<LokiResponse> {
    return this.get("/query", params);
  }

  /** Runs a LogQL query over a time range. `GET /v1/logs/usage/loki/api/v1/query_range` */
  queryRange(params: UsageLogsQueryRangeParams): Promise<LokiResponse> {
    return this.get("/query_range", params);
  }

  /** Lists label names. `GET /v1/logs/usage/loki/api/v1/labels` */
  labels(params?: UsageLogsLabelParams): Promise<LokiResponse<string[]>> {
    return this.get("/labels", params);
  }

  /** Lists values for one label. `GET /v1/logs/usage/loki/api/v1/label/{name}/values` */
  labelValues(name: string, params?: UsageLogsLabelParams): Promise<LokiResponse<string[]>> {
    return this.get(`/label/${encodeURIComponent(name)}/values`, params);
  }

  /** Lists streams matching one or more selectors. `GET /v1/logs/usage/loki/api/v1/series` */
  series(params: UsageLogsSeriesParams): Promise<LokiResponse<Array<Record<string, string>>>> {
    const { match, ...rest } = params;
    return this.get("/series", { ...rest, "match[]": Array.isArray(match) ? match : [match] });
  }

  /** Lists fields detected in log lines. `GET /v1/logs/usage/loki/api/v1/detected_fields` */
  detectedFields(params?: UsageLogsDetectedFieldsParams): Promise<unknown> {
    return this.get("/detected_fields", params);
  }

  /** Lists values for one detected field. `GET /v1/logs/usage/loki/api/v1/detected_field/{name}/values` */
  detectedFieldValues(name: string, params?: UsageLogsDetectedFieldsParams): Promise<unknown> {
    return this.get(`/detected_field/${encodeURIComponent(name)}/values`, params);
  }

  /** Lists detected labels. `GET /v1/logs/usage/loki/api/v1/detected_labels` */
  detectedLabels(params?: UsageLogsLabelParams): Promise<unknown> {
    return this.get("/detected_labels", params);
  }

  /** Returns a LogQL query in canonical form. `GET /v1/logs/usage/loki/api/v1/format_query` */
  formatQuery(params: UsageLogsFormatQueryParams): Promise<LokiResponse<string>> {
    return this.get("/format_query", params);
  }

  /** Returns index statistics for a selector. `GET /v1/logs/usage/loki/api/v1/index/stats` */
  indexStats(params: UsageLogsIndexParams): Promise<unknown> {
    return this.get("/index/stats", params);
  }

  /** Returns log volume for a selector. `GET /v1/logs/usage/loki/api/v1/index/volume` */
  indexVolume(params: UsageLogsIndexParams): Promise<LokiResponse> {
    return this.get("/index/volume", params);
  }

  /** Returns log volume over a time range. `GET /v1/logs/usage/loki/api/v1/index/volume_range` */
  indexVolumeRange(params: UsageLogsIndexParams): Promise<LokiResponse> {
    return this.get("/index/volume_range", params);
  }

  /** Returns detected log patterns. `GET /v1/logs/usage/loki/api/v1/patterns` */
  patterns(params: UsageLogsPatternsParams): Promise<LokiResponse> {
    return this.get("/patterns", params);
  }

  /** Returns build information. `GET /v1/logs/usage/loki/api/v1/status/buildinfo` */
  buildInfo(): Promise<Record<string, unknown>> {
    return this.get("/status/buildinfo");
  }
}
