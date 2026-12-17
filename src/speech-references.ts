/**
 * Reference media for `POST /v1/audio/speech`.
 *
 * Spec v1.0.484 adds three optional fields to `SpeechRequest`:
 * `reference_audio`, `reference_image` and `reference_video`. They guide the
 * generated audio with existing media. Only providers that support reference
 * media read them; other providers drop them and list the dropped names in the
 * `X-Mesh-Dropped-Parameters` response header.
 *
 * Reference URLs must be reachable by the provider. `tos://` and `file://`
 * URLs are refused by the API.
 */

// ---------------------------------------------------------------------------
// Speech reference media types
// ---------------------------------------------------------------------------

/** Optional reference media fields accepted by `SpeechRequest`. */
export interface SpeechReferenceFields {
  /** One to six reference audio clips (URLs). */
  reference_audio?: string[];
  /** A reference image (URL). */
  reference_image?: string;
  /** A reference video (URL). A video reference is billed at a higher rate. */
  reference_video?: string;
}

/** Minimum number of `reference_audio` entries when the field is sent. */
export const SPEECH_REFERENCE_AUDIO_MIN = 1;
/** Maximum number of `reference_audio` entries. */
export const SPEECH_REFERENCE_AUDIO_MAX = 6;

const REFUSED_SCHEMES = ['tos://', 'file://'];

function refusedScheme(url: string): string | undefined {
  const lower = url.trim().toLowerCase();
  return REFUSED_SCHEMES.find((scheme) => lower.startsWith(scheme));
}

/**
 * Checks speech reference fields before a request is sent.
 *
 * Returns a list of problems; an empty list means the fields are valid.
 * The API performs the same checks, so this only saves a round trip.
 *
 * @example
 * ```ts
 * const problems = validateSpeechReferences({
 *   reference_audio: ['https://example.com/voice.wav'],
 * });
 * if (problems.length) throw new Error(problems.join('; '));
 * ```
 */
export function validateSpeechReferences(fields: SpeechReferenceFields): string[] {
  const problems: string[] = [];
  const audio = fields.reference_audio;
  if (audio !== undefined) {
    if (!Array.isArray(audio)) {
      problems.push('reference_audio must be an array of URLs');
    } else {
      if (audio.length < SPEECH_REFERENCE_AUDIO_MIN || audio.length > SPEECH_REFERENCE_AUDIO_MAX) {
        problems.push(
          `reference_audio must contain between ${SPEECH_REFERENCE_AUDIO_MIN} and ${SPEECH_REFERENCE_AUDIO_MAX} entries`,
        );
      }
      audio.forEach((url, i) => {
        if (typeof url !== 'string' || url.trim() === '') {
          problems.push(`reference_audio[${i}] must be a non-empty string`);
          return;
        }
        const scheme = refusedScheme(url);
        if (scheme) problems.push(`reference_audio[${i}] uses unsupported scheme ${scheme}`);
      });
    }
  }
  for (const key of ['reference_image', 'reference_video'] as const) {
    const value = fields[key];
    if (value === undefined) continue;
    if (typeof value !== 'string' || value.trim() === '') {
      problems.push(`${key} must be a non-empty string`);
      continue;
    }
    const scheme = refusedScheme(value);
    if (scheme) problems.push(`${key} uses unsupported scheme ${scheme}`);
  }
  return problems;
}
