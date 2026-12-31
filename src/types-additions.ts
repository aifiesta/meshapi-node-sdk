/**
 * Type additions for API spec v1.0.462.
 *
 * These declarations extend existing request and response shapes with
 * fields added in v1.0.462. They are additive and optional, so existing
 * code keeps compiling. Merge them into `src/types.ts` and re-export them
 * from `src/index.ts` alongside the existing types.
 */

// ---------------------------------------------------------------------------
// Web search (chat completions)
// ---------------------------------------------------------------------------

/**
 * Options for hosted web search on `POST /v1/chat/completions`.
 *
 * Only `search_context_size` is accepted. Any other key is rejected with a
 * 400 error.
 */
export interface WebSearchOptions {
  /** How much search context the model receives, for example `"low"`, `"medium"` or `"high"`. */
  search_context_size?: string;
}

/**
 * Fields added to `ChatCompletionRequest` in v1.0.462.
 */
export interface ChatCompletionRequestWebSearchFields {
  /**
   * Enables hosted web search for this request. A request that uses web
   * search is not served from the response cache.
   */
  web_search_options?: WebSearchOptions;
}

// ---------------------------------------------------------------------------
// Anthropic tools (/v1/messages)
// ---------------------------------------------------------------------------

/**
 * Fields added to `AnthropicTool` in v1.0.462.
 */
export interface AnthropicToolTypeField {
  /**
   * The tool type. Set it to a hosted tool type (for example an Anthropic
   * `web_search_*` type) to use a server-side tool instead of a custom one.
   */
  type?: string;
}

// ---------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------

/**
 * Describes which request parameter caused an error.
 *
 * The exact keys are set by the API; read them defensively.
 */
export interface ParameterError {
  [key: string]: unknown;
}

/**
 * Fields added to `ErrorDetail` in v1.0.462.
 */
export interface ErrorDetailParameterFields {
  /** Present when the error was caused by a specific request parameter. */
  parameter_error?: ParameterError | null;
}

// ---------------------------------------------------------------------------
// Models (/v1/models)
// ---------------------------------------------------------------------------

/**
 * Fields added to `ModelOut` in v1.0.462.
 */
export interface ModelOutSupportedParametersField {
  /** Request parameters this model accepts. */
  supported_parameters?: string[] | null;
}

/**
 * Fields added to `ModelProviderOut` in v1.0.462.
 */
export interface ModelProviderOutSupportedParametersField {
  /** Request parameters this provider offering accepts. */
  supported_parameters?: string[] | null;
}

// ---------------------------------------------------------------------------
// Usage
// ---------------------------------------------------------------------------

/**
 * Fields added to `UsageEventOut` in v1.0.462.
 */
export interface UsageEventOutAdditions {
  /** The parameter named in the error, as the caller spelled it. Null when the error named no parameter. */
  error_param?: string | null;
  /** Why the parameter in `error_param` was refused. Null when the error named no parameter. */
  error_param_reason?: string | null;
  /** The source the request is attributed to. */
  source?: string | null;
}

/**
 * Fields added to `UsageFilter` in v1.0.462.
 */
export interface UsageFilterSourceField {
  /** Return only usage attributed to this source. */
  source?: string;
}

/**
 * Query parameters for `GET /v1/usage/spend-trend`.
 */
export interface SpendTrendTagParam {
  /** Return only spend for requests carrying this tag. */
  tag?: string;
}
