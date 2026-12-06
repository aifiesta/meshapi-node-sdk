/**
 * Types and helpers for parameter support and tag filtering (spec v1.0.454).
 *
 * - `ModelOut.supported_parameters` and `ModelProviderOut.supported_parameters`
 *   list the request fields a model (or one provider row) forwards upstream.
 * - `ErrorDetail.parameter_error` describes a request parameter the gateway refused.
 * - `GET /v1/usage/spend-trend` accepts a repeated `tag=key=value` filter.
 */

// ── Supported parameters ──────────────────────────────────────────────────────

/**
 * Request fields a model or provider row forwards upstream.
 *
 * A listed field means the field is forwarded, not that every value is honoured.
 * `null` means the list is not complete yet for at least one provider.
 */
export type SupportedParameters = string[] | null;

/** Fields added to `ModelOut` in v1.0.454. */
export interface ModelSupportedParametersFields {
  /** Parameters every provider of this model forwards, or `null` while any provider is incomplete. */
  supported_parameters?: SupportedParameters;
}

/** Fields added to `ModelProviderOut` in v1.0.454. */
export interface ModelProviderSupportedParametersFields {
  /** Parameters this provider row forwards, or `null` when unknown. */
  supported_parameters?: SupportedParameters;
}

/**
 * Reports whether a model or provider row lists `name` in `supported_parameters`.
 *
 * Returns `undefined` when the list is absent or `null`, so callers can tell
 * "not listed" (`false`) apart from "unknown" (`undefined`).
 *
 * @example
 * const model = await client.models.retrieve("openai/gpt-4o-mini");
 * if (supportsParameter(model, "temperature") === false) {
 *   // drop temperature from the request
 * }
 */
export function supportsParameter(
  target: { supported_parameters?: SupportedParameters } | null | undefined,
  name: string,
): boolean | undefined {
  const list = target?.supported_parameters;
  if (list === null || list === undefined) return undefined;
  return list.includes(name);
}

// ── Parameter errors ──────────────────────────────────────────────────────────

/**
 * Details about a request parameter the gateway refused.
 *
 * Carried on `ErrorDetail.parameter_error`. The shape is open: read the keys
 * you need and ignore the rest.
 */
export interface ParameterErrorDetail {
  [key: string]: unknown;
}

/** Field added to `ErrorDetail` in v1.0.454. */
export interface ErrorDetailParameterErrorFields {
  /** Present when the error was caused by a request parameter. */
  parameter_error?: ParameterErrorDetail | null;
}

/**
 * Returns `parameter_error` from a parsed error body, or `undefined` when absent.
 *
 * Accepts either the `error` object itself or the full `{ error: ... }` envelope.
 */
export function getParameterError(body: unknown): ParameterErrorDetail | undefined {
  if (!body || typeof body !== "object") return undefined;
  const record = body as Record<string, unknown>;
  const detail =
    record.error && typeof record.error === "object"
      ? (record.error as Record<string, unknown>)
      : record;
  const value = detail.parameter_error;
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as ParameterErrorDetail;
  }
  return undefined;
}

// ── Spend trend tag filter ────────────────────────────────────────────────────

/**
 * Tag filter for `GET /v1/usage/spend-trend`.
 *
 * Every pair must match (AND across pairs). The API returns 422 when request
 * tagging is turned off for the organisation.
 */
export type SpendTrendTagFilter = Record<string, string>;

/** Query parameters added to `GET /v1/usage/spend-trend` in v1.0.454. */
export interface SpendTrendTagParams {
  /** Only count requests that carry all of these tags. */
  tag?: SpendTrendTagFilter;
}

/**
 * Builds the repeated `tag=key=value` query values for a tag filter.
 *
 * @example
 * const qs = new URLSearchParams();
 * for (const v of buildTagQuery({ team: "search", env: "prod" })) qs.append("tag", v);
 * // tag=team%3Dsearch&tag=env%3Dprod
 */
export function buildTagQuery(tags: SpendTrendTagFilter | undefined): string[] {
  if (!tags) return [];
  const out: string[] = [];
  for (const [key, value] of Object.entries(tags)) {
    if (!key) throw new TypeError("Tag keys must be non-empty strings");
    out.push(`${key}=${value}`);
  }
  return out;
}
