// ---------------------------------------------------------------------------
// Conversations (stored chats)
// ---------------------------------------------------------------------------

/**
 * Minimal request surface the conversation and memory-binding resources need.
 * `HttpClient` from `./http` is expected to satisfy this shape.
 */
export interface ResourceTransport {
  request<T>(
    method: 'GET' | 'POST' | 'DELETE',
    path: string,
    options?: {
      body?: unknown;
      query?: Record<string, string | number | boolean | undefined>;
      headers?: Record<string, string>;
    },
  ): Promise<T>;
}

/** Per-call options shared by conversation and memory-binding methods. */
export interface ConversationRequestOptions {
  /**
   * End user the call acts for, sent as `X-Mesh-End-User`.
   * Reads and deletes under `/v1/conversations` made with an `X-Mesh-User-Token`
   * that is not verified must name the end user, or the API answers 422.
   */
  endUser?: string;
  /** Extra request headers, for example `X-Mesh-User-Token`. */
  headers?: Record<string, string>;
}

/** A stored conversation. Fields beyond `id` are passed through as returned. */
export interface Conversation {
  id: string;
  [key: string]: unknown;
}

/** One item of a stored conversation. */
export interface ConversationItem {
  [key: string]: unknown;
}

/** Body for `POST /v1/conversations`. */
export interface CreateConversationRequest {
  end_user?: string;
  items?: ConversationItem[];
  [key: string]: unknown;
}

/** Body for `POST /v1/conversations/{conversation_id}/items`. */
export interface AddConversationItemsRequest {
  items: ConversationItem[];
  end_user?: string;
  turn_id?: string;
}

/** Query for list endpoints under `/v1/conversations`. */
export interface ListConversationsParams {
  [key: string]: string | number | boolean | undefined;
}

/** A page of results. */
export interface ConversationListResponse<T> {
  data?: T[];
  [key: string]: unknown;
}

/** Generic JSON body returned by action and delete endpoints. */
export interface ConversationActionResponse {
  [key: string]: unknown;
}

/**
 * Reference to a stored conversation, accepted by the `conversation` field of
 * chat completions, Responses and Messages requests.
 */
export type ConversationReference = string | Record<string, unknown>;

/** Fields added to inference requests in this version. */
export interface ConversationAwareRequestFields {
  /** Stored conversation this call reads from and appends to. */
  conversation?: ConversationReference;
}

/** Fields added to Anthropic-format requests (`/v1/messages`, count tokens). */
export interface AnthropicConversationFields extends ConversationAwareRequestFields {
  /** Session identifier for the call. */
  session_id?: string;
}

// ---------------------------------------------------------------------------
// Memory bindings
// ---------------------------------------------------------------------------

/** A binding of a memory to an org, team, project or key. */
export interface MemoryBinding {
  id: string;
  [key: string]: unknown;
}

/** Body for `POST /v1/memories/bindings` and `POST /v1/memories/bindings/preview`. */
export interface CreateMemoryBindingRequest {
  [key: string]: unknown;
}

/** Query for `GET /v1/memories/bindings`. */
export interface ListMemoryBindingsParams {
  [key: string]: string | number | boolean | undefined;
}

/** Response of `POST /v1/memories/bindings/preview`. */
export interface MemoryBindingPreview {
  [key: string]: unknown;
}

/** Fields added to memory types in this version. */
export interface MemoryScopeFields {
  /** Scope for a new memory (`CreateMemoryRequest.scope`). */
  scope?: string;
}

export interface MemoryEditableFields {
  /** Whether the caller may edit this memory (`MemorySummary.can_edit`, `MemoryDetail.can_edit`). */
  can_edit?: boolean;
}
