// ---------------------------------------------------------------------------
// Conversations (/v1/conversations)
// ---------------------------------------------------------------------------

/** A stored conversation. Fields beyond `id` depend on the server version. */
export interface Conversation {
  id: string;
  [key: string]: unknown;
}

/** One item stored in a conversation (a message, tool call or summary). */
export interface ConversationItem {
  [key: string]: unknown;
}

/** Body for `POST /v1/conversations`. */
export interface CreateConversationParams {
  [key: string]: unknown;
}

/** Query parameters for list endpoints. All optional. */
export interface ConversationListParams {
  [key: string]: string | number | boolean | undefined;
}

/** Body for `POST /v1/conversations/{conversation_id}/items` (`AddBody`). */
export interface AddConversationItemsParams {
  /** Items to append to the conversation. */
  items: ConversationItem[];
  /** Turn the items belong to. */
  turn_id?: string;
  /** End user the items are recorded for. */
  end_user?: string;
}

/** Body for `POST /v1/conversations/{conversation_id}/compact`. */
export interface CompactConversationParams {
  [key: string]: unknown;
}

/** Generic server response for conversation operations. */
export interface ConversationResponse {
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Memory bindings (/v1/memories/bindings)
// ---------------------------------------------------------------------------

/** A binding attaches a memory to an org, team, project or key. */
export interface MemoryBinding {
  id: string;
  [key: string]: unknown;
}

/** Body for `POST /v1/memories/bindings` and `POST /v1/memories/bindings/preview`. */
export interface CreateMemoryBindingParams {
  [key: string]: unknown;
}

/** Query parameters for `GET /v1/memories/bindings`. */
export interface MemoryBindingListParams {
  [key: string]: string | number | boolean | undefined;
}

/** Generic server response for memory binding operations. */
export interface MemoryBindingResponse {
  [key: string]: unknown;
}
