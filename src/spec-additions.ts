// ---------------------------------------------------------------------------
// Spec v1.0.455 additions
//
// Additive, non-breaking fields introduced in API spec v1.0.455. These types
// are meant to be merged into the matching interfaces in `src/types.ts`
// (ErrorDetail, ModelOut, ModelProviderOut, UsageEventOut, UsageFilter) and
// re-exported from `src/index.ts`.
// ---------------------------------------------------------------------------

/**
 * Details about a request parameter that the API refused.
 *
 * The spec adds this as `ErrorDetail.parameter_error`. Its inner shape is not
 * fixed by the spec, so it is typed as an open record.
 */
export type ParameterError = Record<string, unknown>;

/** Fields added to `ErrorDetail` in v1.0.455. */
export interface ErrorDetailParameterFields {
  /** Present when the error was caused by a specific request parameter. */
  parameter_error?: ParameterError | null;
}

/**
 * Fields added to `ModelOut` and `ModelProviderOut` in v1.0.455.
 *
 * `supported_parameters` lists the request parameters the model (or a single
 * provider row) accepts. It is `null` when the list is not known.
 */
export interface SupportedParametersFields {
  supported_parameters?: string[] | null;
}

/**
 * What made a request, as recorded on a usage row.
 *
 * Taken from the API key's default source label, else a recognised
 * User-Agent (for example `openai-sdk-python`), else `unknown`. Any string
 * may appear, so the type stays open.
 */
export type UsageSource = string;

/** Field added to `UsageEventOut` in v1.0.455. */
export interface UsageEventSourceFields {
  /** What made the request. `unknown` for rows written before this field existed. */
  source?: UsageSource;
}

/** Field added to `UsageFilter` in v1.0.455. */
export interface UsageFilterSourceFields {
  /** Return only usage rows with this source. */
  source?: UsageSource;
}

/** Query parameters for `GET /v1/usage/spend-trend`. */
export interface SpendTrendParams {
  /** Return only spend for requests carrying this tag. */
  tag?: string;
  [key: string]: string | number | boolean | undefined;
}

/**
 * Builds the query string for `GET /v1/usage/spend-trend`.
 *
 * Undefined values are dropped. Returns an empty string when no parameters
 * are set, otherwise a string starting with `?`.
 *
 * @example
 * buildSpendTrendQuery({ tag: "checkout" }); // "?tag=checkout"
 */
export function buildSpendTrendQuery(params: SpendTrendParams = {}): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}
