/**
 * Types and helpers for spec v1.0.451.
 *
 * - `ErrorDetail.parameter_error`: structured detail when a provider rejects a parameter.
 * - `ModelOut.supported_parameters` / `ModelProviderOut.supported_parameters`: parameters a model or provider supports.
 * - `GET /v1/usage/spend-trend?tag=key=value`: filter the spend trend by request tags.
 */

// ---------------------------------------------------------------------------
// Parameter errors (ErrorDetail.parameter_error)
// ---------------------------------------------------------------------------

/** Suggests removing the named parameter and retrying. */
export interface RemoveParameterAction {
  type: 'remove_parameter';
  /** The parameter to remove, spelled as the request sent it. */
  parameter: string;
}

/** Suggests retrying with another provider of the same model that supports the parameter. */
export interface UseProviderAction {
  type: 'use_provider';
  /** Provider slug to pin on the retry. */
  provider: string;
}

/** A suggested fix, discriminated on `type`. */
export type ParameterErrorAction = RemoveParameterAction | UseProviderAction;

/** Why the provider rejected the parameter. */
export type ParameterErrorReason = 'parameter_not_supported' | 'value_not_supported' | (string & {});

/**
 * Structured detail attached to an error when the upstream provider named a
 * parameter the request sent. May be absent or `null`.
 */
export interface ParameterError {
  /** The parameter the provider blamed. */
  parameter: string;
  reason: ParameterErrorReason;
  /** Who decided the parameter is unsupported (currently `provider`). */
  decided_by?: 'provider' | (string & {});
  /** How the cause was determined (currently `inferred`). */
  confidence?: 'inferred' | (string & {});
  /** Suggested fixes, in order. */
  actions?: ParameterErrorAction[];
}

/** Fields added to `ErrorDetail`. */
export interface ErrorDetailParameterFields {
  /** The parameter named by the error, when known. */
  param?: string | null;
  parameter_error?: ParameterError | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asParameterError(value: unknown): ParameterError | null {
  if (!isRecord(value) || typeof value.parameter !== 'string') return null;
  return value as unknown as ParameterError;
}

/**
 * Returns the `parameter_error` block from an API error, an error body, or an
 * `ErrorDetail`, or `null` when none is present.
 *
 * @example
 * try { await client.chat.completions.create(req); }
 * catch (err) {
 *   const pe = getParameterError(err);
 *   if (pe) console.log(pe.parameter, pe.reason);
 * }
 */
export function getParameterError(source: unknown): ParameterError | null {
  if (!isRecord(source)) return null;
  const direct = asParameterError(source.parameter_error);
  if (direct) return direct;
  for (const key of ['error', 'body', 'detail', 'details']) {
    const nested = source[key];
    if (isRecord(nested) && nested !== source) {
      const found = getParameterError(nested);
      if (found) return found;
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Supported parameters (ModelOut / ModelProviderOut)
// ---------------------------------------------------------------------------

/**
 * Field added to `ModelOut` and `ModelProviderOut`. On a model it lists the
 * parameters every active provider supports; on a provider row, that
 * provider's own list. `null` when the list is not published or incomplete.
 */
export interface SupportedParametersField {
  supported_parameters?: string[] | null;
}

/**
 * Returns `true`, `false`, or `null` when the model or provider does not
 * publish a list.
 */
export function supportsParameter(entry: SupportedParametersField, parameter: string): boolean | null {
  const list = entry.supported_parameters;
  if (!Array.isArray(list)) return null;
  return list.includes(parameter);
}

// ---------------------------------------------------------------------------
// Spend trend tag filter (GET /v1/usage/spend-trend?tag)
// ---------------------------------------------------------------------------

/** Tag filter: an object or a list of key/value pairs. All pairs must match. */
export type TagFilter = Record<string, string> | Array<[string, string]>;

/** Converts a tag filter into repeated `tag=key=value` query values. */
export function tagQueryValues(tags: TagFilter | undefined): string[] {
  if (!tags) return [];
  const pairs = Array.isArray(tags) ? tags : Object.entries(tags);
  return pairs.map(([key, value]) => {
    if (!key) throw new Error('Tag keys must be non-empty');
    return `${key}=${value}`;
  });
}

/** Appends one `tag` query parameter per pair to `params`. */
export function appendTagParams(params: URLSearchParams, tags: TagFilter | undefined): URLSearchParams {
  for (const value of tagQueryValues(tags)) params.append('tag', value);
  return params;
}
