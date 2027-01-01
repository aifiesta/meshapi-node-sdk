/**
 * Adjusted parameters on video submit responses.
 *
 * When a video provider serves a request with a different named tier than the
 * one requested (for example a requested `360p` served at `720p`), the submit
 * response from `POST /v1/videos` now carries an `adjusted_parameters` list.
 * Each entry names the parameter, the value you asked for and the value that
 * was actually served. Pricing follows the served value.
 *
 * Only named tiers that differ are reported: aliases and exact sizes are not
 * flagged. Poll and retrieve responses do not carry this field.
 */

/** One parameter the gateway served with a different value than requested. */
export interface AdjustedParameter {
  /** Name of the request parameter that was adjusted, e.g. `resolution`. */
  name: string;
  /** The value sent in the request. */
  requested: string;
  /** The value the provider actually served. */
  served: string;
}

/** Shape of the `adjusted_parameters` field on a video submit response. */
export interface VideoSubmitResponseAdjustments {
  /**
   * Parameters served with a different value than requested.
   * Absent or empty when every parameter was served as requested.
   */
  adjusted_parameters?: AdjustedParameter[] | null;
}

/**
 * Returns the adjusted parameters of a video submit response.
 *
 * Always returns an array: empty when the response has no adjustments.
 *
 * @example
 * ```ts
 * const job = await client.video.generate({ model, prompt, resolution: "360p" });
 * for (const p of getAdjustedParameters(job)) {
 *   console.log(`${p.name}: requested ${p.requested}, served ${p.served}`);
 * }
 * ```
 */
export function getAdjustedParameters(
  response: VideoSubmitResponseAdjustments | null | undefined,
): AdjustedParameter[] {
  const list = response?.adjusted_parameters;
  return Array.isArray(list) ? list : [];
}

/**
 * Finds the adjustment for one parameter, e.g. `resolution`.
 *
 * @returns The adjustment, or `undefined` when that parameter was served as requested.
 */
export function findAdjustedParameter(
  response: VideoSubmitResponseAdjustments | null | undefined,
  name: string,
): AdjustedParameter | undefined {
  return getAdjustedParameters(response).find((p) => p.name === name);
}
