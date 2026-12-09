/**
 * Types and helpers for the fields and query parameter added in API v1.0.458.
 *
 * - `ErrorDetail.parameter_error`
 * - `ModelOut.supported_parameters`
 * - `ModelProviderOut.supported_parameters`
 * - `UsageEventOut.source`
 * - `UsageFilter.source`
 * - `GET /v1/usage/spend-trend?tag`
 *
 * This module has no runtime dependencies.
 */

// ---------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------

/**
 * Extra detail about a request parameter the API refused.
 * The exact keys depend on the error, so the shape is kept open.
 */
export type ParameterErrorDetail = Record<string, unknown>;

/** Additive fields on the API `ErrorDetail` object. */
export interface ErrorDetailParameterFields {
  /** Present when the error is about a specific request parameter. */
  parameter_error?: ParameterErrorDetail | null;
}

// ---------------------------------------------------------------------------
// Models
// ---------------------------------------------------------------------------

/** Additive fields on `ModelOut` returned by `GET /v1/models`. */
export interface ModelSupportedParametersFields {
  /** Request parameters the model accepts. */
  supported_parameters?: string[] | null;
}

/** Additive fields on `ModelProviderOut` (one provider offering of a model). */
export interface ModelProviderSupportedParametersFields {
  /** Request parameters this provider offering accepts. */
  supported_parameters?: string[] | null;
}

/**
 * Returns true when the model or provider lists `param` in `supported_parameters`.
 * Returns `undefined` when the list is absent, since absence means unknown.
 */
export function supportsParameter(
  target: ModelSupportedParametersFields | ModelProviderSupportedParametersFields,
  param: string,
): boolean | undefined {
  const list = target.supported_parameters;
  if (!Array.isArray(list)) return undefined;
  return list.includes(param);
}

// ---------------------------------------------------------------------------
// Usage
// ---------------------------------------------------------------------------

/** Additive fields on `UsageEventOut`. */
export interface UsageEventSourceFields {
  /**
   * What made the request, for example an SDK name or a key label.
   * Reads `unknown` when no source could be derived.
   */
  source?: string | null;
}

/** Additive fields on `UsageFilter`. */
export interface UsageFilterSourceFields {
  /** Only include usage rows with this `source`. */
  source?: string | null;
}

/** Query parameters for `GET /v1/usage/spend-trend`. */
export interface SpendTrendParams {
  /** Only include spend for requests carrying this tag. */
  tag?: string;
  /** Any other query parameters the endpoint accepts. */
  [key: string]: string | number | boolean | undefined;
}

/** Builds the query string for `GET /v1/usage/spend-trend`, skipping unset values. */
export function buildSpendTrendQuery(params: SpendTrendParams = {}): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    search.append(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}
