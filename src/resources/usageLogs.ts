/**
 * Loki-compatible read API over usage records: `/v1/logs/usage/loki/api/v1/*`.
 *
 * Each served request has one usage record (requested and served model, tokens,
 * cost, status, error code, tags, request id). Uses the same `logs:read` key as `/v1/logs`.
 */

import type { QueryValue, ResourceTransport } from "./connectors.js";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** Common time-window parameters (RFC3339 or Unix epoch nanoseconds). */
export interface UsageLogsTimeRange {
  start?: string | number;
  end?: string | number;
  [key: string]: QueryValue;
}

/** Parameters for an instant query. */
export interface UsageLogsQueryParams {
  query: string;
  limit?: number;
  time?: string | number;
  direction?: "forward" | "backward";
  [key: string]: QueryValue;
}

/** Parameters for a range query. */
export interface UsageLogsQueryRangeParams extends UsageLogsTimeRange {
  query: string;
  limit?: number;
  step?: string | number;
  interval?: string | number;
  direction?: "forward" | "backward";
}

/** Parameters that take an optional LogQL selector or query. */
export interface UsageLogsSelectorParams extends UsageLogsTimeRange {
  query?: string;
}

/** Parameters for series lookup. */
export interface UsageLogsSeriesParams extends UsageLogsTimeRange {
  match?: string;
}

/** Loki-style response envelope. */
export interface UsageLogsResponse {
  status?: string;
  data?: unknown;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Resource
// ---------------------------------------------------------------------------

const BASE = "/v1/logs/usage/loki/api/v1";

function named(name: string): string {
  if (!name) {
    throw new TypeError("name is required");
  }
  return encodeURIComponent(name);
}

export class UsageLogsResource {
  constructor(private readonly transport: ResourceTransport) {}

  private get<T>(path: string, query?: Record<string, QueryValue>): Promise<T> {
    return this.transport.request<T>({ method: "GET", path: `${BASE}${path}`, query });
  }

  /** Run an instant LogQL query (`GET .../query`). */
  query<T = UsageLogsResponse>(params: UsageLogsQueryParams): Promise<T> {
    return this.get<T>("/query", params);
  }

  /** Run a LogQL query over a time range (`GET .../query_range`). */
  queryRange<T = UsageLogsResponse>(params: UsageLogsQueryRangeParams): Promise<T> {
    return this.get<T>("/query_range", params);
  }

  /** List label names (`GET .../labels`). */
  labels<T = UsageLogsResponse>(params?: UsageLogsSelectorParams): Promise<T> {
    return this.get<T>("/labels", params);
  }

  /** List values for one label (`GET .../label/{name}/values`). */
  labelValues<T = UsageLogsResponse>(name: string, params?: UsageLogsSelectorParams): Promise<T> {
    return this.get<T>(`/label/${named(name)}/values`, params);
  }

  /** List series matching a selector (`GET .../series`). */
  series<T = UsageLogsResponse>(params?: UsageLogsSeriesParams): Promise<T> {
    return this.get<T>("/series", params);
  }

  /** List detected fields (`GET .../detected_fields`). */
  detectedFields<T = UsageLogsResponse>(params?: UsageLogsSelectorParams): Promise<T> {
    return this.get<T>("/detected_fields", params);
  }

  /** List values for one detected field (`GET .../detected_field/{name}/values`). */
  detectedFieldValues<T = UsageLogsResponse>(name: string, params?: UsageLogsSelectorParams): Promise<T> {
    return this.get<T>(`/detected_field/${named(name)}/values`, params);
  }

  /** List detected labels (`GET .../detected_labels`). */
  detectedLabels<T = UsageLogsResponse>(params?: UsageLogsSelectorParams): Promise<T> {
    return this.get<T>("/detected_labels", params);
  }

  /** Format a LogQL query (`GET .../format_query`). */
  formatQuery<T = UsageLogsResponse>(params: { query: string; [key: string]: QueryValue }): Promise<T> {
    return this.get<T>("/format_query", params);
  }

  /** Index statistics for a selector (`GET .../index/stats`). */
  indexStats<T = UsageLogsResponse>(params?: UsageLogsSelectorParams): Promise<T> {
    return this.get<T>("/index/stats", params);
  }

  /** Log volume for a selector (`GET .../index/volume`). */
  indexVolume<T = UsageLogsResponse>(params?: UsageLogsSelectorParams): Promise<T> {
    return this.get<T>("/index/volume", params);
  }

  /** Log volume over a range (`GET .../index/volume_range`). */
  indexVolumeRange<T = UsageLogsResponse>(params?: UsageLogsSelectorParams & { step?: string | number }): Promise<T> {
    return this.get<T>("/index/volume_range", params);
  }

  /** Detected log patterns (`GET .../patterns`). */
  patterns<T = UsageLogsResponse>(params?: UsageLogsSelectorParams & { step?: string | number }): Promise<T> {
    return this.get<T>("/patterns", params);
  }

  /** Build information (`GET .../status/buildinfo`). */
  buildInfo<T = Record<string, unknown>>(): Promise<T> {
    return this.get<T>("/status/buildinfo");
  }
}
