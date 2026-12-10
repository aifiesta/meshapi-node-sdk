/**
 * Type additions for API v1.0.461.
 *
 * These declarations augment interfaces that already live in `./types`, so the
 * existing definitions stay untouched and the new members merge into them.
 * All additions are optional and non-breaking.
 */
import type {} from './types';

/**
 * Details about a request parameter the selected model or provider refused.
 *
 * Returned on `ErrorDetail.parameter_error` when an error is caused by a
 * parameter rather than by the request as a whole.
 */
export interface ParameterError {
  /** The parameter name as the caller sent it. */
  param?: string;
  /** Why the parameter was refused, for example `parameter_not_supported` or `value_not_supported`. */
  reason?: string;
  /** Additional fields the API may include. */
  [key: string]: unknown;
}

/**
 * What made a request, as recorded on usage rows. Common values include
 * `openai-sdk-python`, `anthropic-sdk-typescript` and `unknown`. Other values
 * are possible, so treat this as an open string.
 */
export type UsageSource = string;

declare module './types' {
  interface ErrorDetail {
    /** Present when the error was caused by a specific request parameter. */
    parameter_error?: ParameterError | null;
  }

  interface ModelOut {
    /** Request parameters this model accepts, for example `temperature` or `tools`. */
    supported_parameters?: string[] | null;
  }

  interface ModelProviderOut {
    /** Request parameters this provider's offering of the model accepts. */
    supported_parameters?: string[] | null;
  }

  interface UsageEventOut {
    /** The parameter named in the error's `parameter_error`, in the caller's spelling. */
    error_param?: string | null;
    /** The reason recorded for `error_param`. */
    error_param_reason?: string | null;
    /** What made the request. Rows written before this field existed read `unknown`. */
    source?: UsageSource | null;
  }

  interface UsageFilter {
    /** Only return usage rows with this `source`. */
    source?: UsageSource | null;
  }
}
