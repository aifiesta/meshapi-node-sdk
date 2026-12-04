/**
 * Parameter support metadata and parameter errors.
 *
 * - `supported_parameters` on models and provider rows lists the request
 *   parameters a model (or one provider of it) supports. It is `null` while
 *   the list is incomplete or not yet published.
 * - `parameter_error` on an error body names the request parameter an
 *   upstream provider rejected, with suggested actions.
 * - `buildSpendTrendTagQuery` builds the repeated `tag=key=value` filter for
 *   `GET /v1/usage/spend-trend`.
 */

// ---------------------------------------------------------------------------
// Supported parameters (ModelOut / ModelProviderOut)
// ---------------------------------------------------------------------------

/**
 * Fields added to `ModelOut` and `ModelProviderOut`.
 *
 * On a model, the list holds the parameters supported by every active
 * provider of that model. On a provider row, it holds that provider's own
 * list. `null` means the list is incomplete or not published.
 */
export interface SupportedParametersFields {
  supported_parameters?: string[] | null;
}

/**
 * Returns `true` when `model` reports `parameter` as supported.
 * Returns `undefined` when the model publishes no list, so callers can tell
 * "unknown" apart from "not supported".
 */
export function supportsParameter(
  model: SupportedParametersFields,
  parameter: string,
): boolean | undefined {
  const list = model.supported_parameters;
  if (list === null || list === undefined) return undefined;
  return list.includes(parameter);
}

// ---------------------------------------------------------------------------
// Parameter errors (ErrorDetail.parameter_error)
// ---------------------------------------------------------------------------

/** Why the parameter was rejected. */
export type ParameterErrorReason =
  | 'parameter_not_supported'
  | 'value_not_supported'
  | (string & {});

/** Suggests resending the request without `parameter`. */
export interface RemoveParameterAction {
  type: 'remove_parameter';
  parameter: string;
}

/** Suggests pinning another provider of the same model that supports the parameter. */
export interface UseProviderAction {
  type: 'use_provider';
  provider: string;
}

/** An action on a parameter error, discriminated on `type`. */
export type ParameterErrorAction = RemoveParameterAction | UseProviderAction;

/** The optional `parameter_error` block on an error detail. */
export interface ParameterError {
  parameter: string;
  reason: ParameterErrorReason;
  decided_by?: 'provider' | (string & {});
  confidence?: 'inferred' | (string & {});
  actions?: ParameterErrorAction[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asParameterError(value: unknown): ParameterError | undefined {
  if (!isRecord(value)) return undefined;
  if (typeof value.parameter !== 'string' || typeof value.reason !== 'string') {
    return undefined;
  }
  return value as unknown as ParameterError;
}

/**
 * Extracts `parameter_error` from an error body, an error detail, or an
 * error object carrying a `body`. Returns `undefined` when none is present.
 */
export function getParameterError(source: unknown): ParameterError | undefined {
  if (!isRecord(source)) return undefined;
  const direct = asParameterError(source.parameter_error);
  if (direct) return direct;
  if (isRecord(source.error)) {
    const nested = asParameterError(source.error.parameter_error);
    if (nested) return nested;
  }
  if (isRecord(source.body)) return getParameterError(source.body);
  return undefined;
}

// ---------------------------------------------------------------------------
// Spend trend tag filter (GET /v1/usage/spend-trend ?tag)
// ---------------------------------------------------------------------------

/** Tag filter: an object or a list of `[key, value]` pairs. Pairs are ANDed. */
export type TagFilter = Record<string, string> | Array<[string, string]>;

/**
 * Appends one `tag=key=value` parameter per pair to `params`.
 * Throws when a key is empty or contains `=`.
 */
export function appendTagFilters(params: URLSearchParams, tags: TagFilter): URLSearchParams {
  const pairs: Array<[string, string]> = Array.isArray(tags) ? tags : Object.entries(tags);
  for (const [key, value] of pairs) {
    if (key.length === 0 || key.includes('=')) {
      throw new Error(`Invalid tag key: ${JSON.stringify(key)}`);
    }
    params.append('tag', `${key}=${value}`);
  }
  return params;
}

/** Returns the encoded query string for a tag filter, without a leading `?`. */
export function buildSpendTrendTagQuery(tags: TagFilter): string {
  return appendTagFilters(new URLSearchParams(), tags).toString();
}
