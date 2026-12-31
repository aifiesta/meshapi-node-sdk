/**
 * Type additions for API v1.0.460.
 *
 * These declarations merge into the existing interfaces in `./types`, so
 * existing names and fields stay as they are. Every new field is optional,
 * so the change is backwards compatible.
 */

/**
 * Details about a request parameter the upstream model refused.
 *
 * Present on an error body when the failure is tied to one request parameter.
 * `reason` tells you whether the parameter itself is unsupported
 * (`parameter_not_supported`) or only the value you sent is unsupported
 * (`value_not_supported`).
 */
export interface ParameterErrorDetail {
  /** The parameter name as you sent it. */
  param?: string | null;
  /** Why the parameter was refused, e.g. `parameter_not_supported` or `value_not_supported`. */
  reason?: string | null;
  [key: string]: unknown;
}

declare module './types' {
  interface ErrorDetail {
    /** Set when the error was caused by a specific request parameter. */
    parameter_error?: ParameterErrorDetail | null;
  }

  interface ModelOut {
    /** Request parameters this model accepts. `null` when not published. */
    supported_parameters?: string[] | null;
  }

  interface ModelProviderOut {
    /** Request parameters this provider's offering of the model accepts. `null` when not published. */
    supported_parameters?: string[] | null;
  }

  interface UsageEventOut {
    /** The parameter that caused the error, spelled as you sent it. `null` unless the error carried `parameter_error`. */
    error_param?: string | null;
    /** Why `error_param` was refused. `null` unless the error carried `parameter_error`. */
    error_param_reason?: string | null;
    /** What made the request, e.g. `openai-sdk-python` or a key's default source. `unknown` when it cannot be derived. */
    source?: string;
  }

  interface UsageFilter {
    /** Only return usage rows with this `source`. */
    source?: string;
  }
}
