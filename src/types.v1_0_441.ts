// ---------------------------------------------------------------------------
// API v1.0.441 additions
//
// These declarations cover the additive request/response members introduced
// in API v1.0.441. They are intended to be merged into the matching
// interfaces in `src/types.ts` (ImageGenerationRequest, ImageOptions,
// ResponsesRequest, SearchRequest, VideoEditRequest, VideoGenerateRequest,
// VideoGenerationRequest, WebSearchRequest, WebSearchResponse, OrgPermission).
// All members are optional, so existing callers are unaffected.
// ---------------------------------------------------------------------------

// --- Images ----------------------------------------------------------------

/**
 * Frame controls for multi-frame (animated) image generation.
 * Added to `ImageGenerationRequest` and `ImageOptions`.
 */
export interface ImageFrameOptions {
  /** Number of frames to generate. */
  frame_count?: number | null;
  /** Duration of each frame, in milliseconds. */
  frame_duration_ms?: number | null;
}

// --- Video -----------------------------------------------------------------

/**
 * Output dimensions for video requests.
 * Added to `VideoGenerationRequest`, `VideoGenerateRequest` and `VideoEditRequest`.
 */
export interface VideoDimensions {
  /** Output width in pixels. */
  width?: number | null;
  /** Output height in pixels. */
  height?: number | null;
}

// --- Organisations ---------------------------------------------------------

/** Permissions added to `OrgPermission` for managing registered MCP servers. */
export type McpServerOrgPermission = 'mcp_servers:read' | 'mcp_servers:write';

// --- Responses -------------------------------------------------------------

/**
 * A tool that exposes the tools of an MCP server registered for your
 * organisation. Accepted in `ResponsesRequest.tools` alongside built-in and
 * function tools.
 *
 * @example
 * ```ts
 * const tool: McpTool = { type: 'mcp', server_label: 'docs', require_approval: 'never' };
 * ```
 */
export interface McpTool {
  type: 'mcp';
  /** Label of a server registered for your organisation. */
  server_label: string;
  /** Approval mode for tool calls. `'never'` lets the gateway run calls for you. */
  require_approval?: 'never' | (string & {});
  [key: string]: unknown;
}

// --- Search ----------------------------------------------------------------

/** Added to `SearchRequest`. */
export interface SearchModeOptions {
  /** Search mode for the request. */
  mode?: string | null;
}

/** Image controls added to `WebSearchRequest`. */
export interface WebSearchImageOptions {
  /** Return images related to the query in `images`. */
  include_images?: boolean | null;
  /** Return a description for each image. Requires `include_images: true`. */
  include_image_descriptions?: boolean | null;
}

/** One image returned by a web search. */
export interface WebSearchImage {
  url: string;
  title?: string | null;
  description?: string | null;
}

/** Added to `WebSearchResponse`. */
export interface WebSearchImagesResult {
  /** `null` when images were not requested, `[]` when none were found. */
  images?: WebSearchImage[] | null;
}
