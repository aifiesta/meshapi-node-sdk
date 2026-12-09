/**
 * Parameter support and parameter-error types (spec v1.0.459).
 *
 * These types cover:
 * - `supported_parameters` on `ModelOut` and `ModelProviderOut` (`GET /v1/models`).
 * - `parameter_error` on `ErrorDetail` in API error bodies.
 * - `error_param`, `error_param_reason` and `source` on `UsageEventOut`.
 * - `source` on `UsageFilter`.
 * - The `tag` query parameter on `GET /v1/usage/spend-trend`.
 *
 * All new fields are optional, so existing code keeps compiling.
 */

// ---------------------------------------------------------------------------
// Models: supported parameters
// ---------------------------------------------------------------------------

/** Fields added to a model entry returned by `GET /v1/models`. */
export interface ModelSupportedParameters {
  /** Request parameters the model accepts, when published. */
  supported_parameters?: string[] | null;
}

/** Fields added to a model's per-provider entry. */
export interface ModelProviderSupportedParameters {
  /** Request parameters this provider accepts for the model, when published. */
  supported_parameters?: string[] | null;
}

/**
 * Returns `true` when `name` is listed in `supported_parameters`.
 * Returns `undefined` when the list is not published, so callers can tell
 * "not supported" apart from "unknown".
 */
export function supportsParameter(
  entry: ModelSupportedParameters | ModelProviderSupportedParameters | null | undefined,
  name: string,
): boolean | undefined {
  const list = entry?.supported_parameters;
  if (!Array.isArray(list)) return undefined;
  return list.includes(name);
}

// ---------------------------------------------------------------------------
// Errors: parameter_error
// ---------------------------------------------------------------------------

/**
 * Details about a request parameter the upstream refused.
 * The exact shape is defined by the API; keys are kept open.
 */
export type ParameterErrorDetail = Record<string, unknown>;

/** Field added to `ErrorDetail` in API error bodies. */
export interface ErrorDetailParameterError {
  /** Present when the error was caused by a specific request parameter. */
  parameter_error?: ParameterErrorDetail | null;
}

/**
 * Reads `parameter_error` from an error detail object, or from a full error
 * body shaped `{ error: { ... } }`. Returns `null` when absent.
 */
export function getParameterError(body: unknown): ParameterErrorDetail | null {
  if (!body || typeof body !== "object") return null;
  const obj = body as Record<string, unknown>;
  const detail =
    obj.error && typeof obj.error === "object" ? (obj.error as Record<string, unknown>) : obj;
  const pe = detail.parameter_error;
  if (pe && typeof pe === "object" && !Array.isArray(pe)) {
    return pe as ParameterErrorDetail;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Usage: error parameter and source
// ---------------------------------------------------------------------------

/** Fields added to `UsageEventOut` (`/v1/usage/events`, `/v1/usage/requests/{id}`). */
export interface UsageEventParameterFields {
  /** The parameter name, as the caller spelled it, that caused the error. */
  error_param?: string | null;
  /** Why the parameter was refused. */
  error_param_reason?: string | null;
  /** What made the request (for example an SDK signature), or `unknown`. */
  source?: string | null;
}

/** Field added to `UsageFilter`. */
export interface UsageFilterSource {
  /** Only return usage from this request source. */
  source?: string;
}

// ---------------------------------------------------------------------------
// Usage: spend trend
// ---------------------------------------------------------------------------

/** Query parameters for `GET /v1/usage/spend-trend`. */
export interface SpendTrendParams {
  /** Only include spend for requests carrying this tag. */
  tag?: string;
  [key: string]: string | number | boolean | undefined;
}

/** Builds the query string for `GET /v1/usage/spend-trend`, skipping unset values. */
export function buildSpendTrendQuery(params: SpendTrendParams = {}): string {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    qs.append(key, String(value));
  }
  const s = qs.toString();
  return s ? `?${s}` : "";
}
