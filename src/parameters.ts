/**
 * Parameter support metadata and structured parameter errors.
 *
 * - `ModelOut.supported_parameters` lists the tracked request parameters that
 *   every active provider of a model supports. It is `null` while any
 *   provider's list is incomplete.
 * - `ModelProviderOut.supported_parameters` lists one provider's own
 *   supported parameters.
 * - `ErrorDetail.parameter_error` names the request parameter a provider
 *   rejected, plus the actions you can take to retry.
 *
 * All three fields are optional and nullable. Treat a missing or `null`
 * value as "unknown", not as "unsupported".
 */

// ---------------------------------------------------------------------------
// Supported parameters
// ---------------------------------------------------------------------------

/** Shape shared by `ModelOut` and `ModelProviderOut` for parameter support. */
export interface SupportedParametersFields {
  /**
   * Request parameters the model (or provider row) forwards upstream.
   * A listed parameter means "forwarded", not "every value honoured".
   * `null` or absent means the list is not known.
   */
  supported_parameters?: string[] | null;
}

/**
 * Report whether a model or provider row supports a request parameter.
 *
 * @param entry - A `ModelOut` or `ModelProviderOut` object.
 * @param parameter - The request parameter name, e.g. `"temperature"`.
 * @returns `true` or `false` when the list is published, `null` when it is not known.
 *
 * @example
 * ```ts
 * const model = await client.models.retrieve("openai/gpt-4o-mini");
 * if (supportsParameter(model, "top_p") === false) {
 *   // drop top_p before sending
 * }
 * ```
 */
export function supportsParameter(
  entry: SupportedParametersFields | null | undefined,
  parameter: string,
): boolean | null {
  const list = entry?.supported_parameters;
  if (!Array.isArray(list)) return null;
  return list.includes(parameter);
}

// ---------------------------------------------------------------------------
// Parameter errors
// ---------------------------------------------------------------------------

/** Why a parameter was rejected. Unknown future values are passed through as strings. */
export type ParameterErrorReason =
  | "parameter_not_supported"
  | "value_not_supported"
  | (string & {});

/** Retry without the named parameter. */
export interface RemoveParameterAction {
  type: "remove_parameter";
  /** The parameter to remove, in the spelling your request used. */
  parameter: string;
}

/** Retry pinned to another provider of the same model that supports the parameter. */
export interface UseProviderAction {
  type: "use_provider";
  /** Provider slug to route to. */
  provider: string;
}

/** One suggested action, discriminated on `type`. */
export type ParameterErrorAction = RemoveParameterAction | UseProviderAction;

/** The `parameter_error` block on an error body. */
export interface ParameterError {
  /** The request parameter the provider rejected. */
  parameter: string;
  reason: ParameterErrorReason;
  /** Who decided the parameter was rejected, e.g. `"provider"`. */
  decided_by?: string;
  /** How the cause was determined, e.g. `"inferred"`. */
  confidence?: string;
  actions: ParameterErrorAction[];
}

/** The parameter-related fields of `ErrorDetail`. */
export interface ErrorDetailParameterFields {
  /** The request parameter the error refers to, when known. */
  param?: string | null;
  /** Structured detail for a rejected parameter, when the provider named one. */
  parameter_error?: ParameterError | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseAction(value: unknown): ParameterErrorAction | null {
  if (!isRecord(value)) return null;
  if (value.type === "remove_parameter" && typeof value.parameter === "string") {
    return { type: "remove_parameter", parameter: value.parameter };
  }
  if (value.type === "use_provider" && typeof value.provider === "string") {
    return { type: "use_provider", provider: value.provider };
  }
  return null;
}

/**
 * Read `parameter_error` from an API error body.
 *
 * Accepts either the full body (`{ error: { ... } }`) or the `error` object
 * itself. Unknown action types are skipped.
 *
 * @returns The parsed block, or `null` when the body carries none.
 */
export function getParameterError(body: unknown): ParameterError | null {
  if (!isRecord(body)) return null;
  const detail = isRecord(body.error) ? body.error : body;
  const raw = detail.parameter_error;
  if (!isRecord(raw) || typeof raw.parameter !== "string" || typeof raw.reason !== "string") {
    return null;
  }
  const actions = Array.isArray(raw.actions)
    ? raw.actions.map(parseAction).filter((a): a is ParameterErrorAction => a !== null)
    : [];
  const result: ParameterError = { parameter: raw.parameter, reason: raw.reason, actions };
  if (typeof raw.decided_by === "string") result.decided_by = raw.decided_by;
  if (typeof raw.confidence === "string") result.confidence = raw.confidence;
  return result;
}
