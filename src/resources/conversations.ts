/**
 * Stored conversations: `/v1/conversations`.
 *
 * A stored conversation keeps its items on MeshAPI so later requests can refer
 * to it by id through the `conversation` field on chat completions, Responses
 * and Messages requests.
 */

/** Options passed to the transport for a single request. */
export interface ResourceRequestOptions {
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
}

/** Minimal transport contract used by this resource. */
export interface ResourceTransport {
  request<T>(method: string, path: string, options?: ResourceRequestOptions): Promise<T>;
}

// ---------------------------------------------------------------------------
// Conversations types
// ---------------------------------------------------------------------------

/** A stored conversation. Only `id` is guaranteed; other fields are passed through. */
export interface Conversation {
  id: string;
  [key: string]: unknown;
}

/** Body for `POST /v1/conversations`. */
export interface CreateConversationParams {
  [key: string]: unknown;
}

/** Query for `GET /v1/conversations`. */
export interface ListConversationsParams {
  [key: string]: string | number | boolean | undefined;
}

/** A single item stored in a conversation. */
export interface ConversationItem {
  [key: string]: unknown;
}

/** Body for `POST /v1/conversations/{conversation_id}/items`. */
export interface AddConversationItemsParams {
  /** Items to append to the conversation. */
  items: ConversationItem[];
  /** Turn the items belong to. */
  turn_id?: string;
  /** End user the items are recorded for. */
  end_user?: unknown;
  [key: string]: unknown;
}

/** Query for `GET /v1/conversations/{conversation_id}/items`. */
export interface ListConversationItemsParams {
  [key: string]: string | number | boolean | undefined;
}

/** Generic JSON response for operations whose shape is not pinned by the SDK. */
export type ConversationResponse = Record<string, unknown>;

function requireId(name: string, value: string): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new TypeError(`${name} must be a non-empty string`);
  }
  return encodeURIComponent(value);
}

/** Items of a stored conversation: `/v1/conversations/{conversation_id}/items`. */
export class ConversationItemsResource {
  constructor(private readonly http: ResourceTransport) {}

  /** List the items of a conversation. */
  list(conversationId: string, params?: ListConversationItemsParams): Promise<ConversationResponse> {
    const id = requireId('conversationId', conversationId);
    return this.http.request('GET', `/v1/conversations/${id}/items`, { query: params });
  }

  /** Append items to a conversation. */
  add(conversationId: string, params: AddConversationItemsParams): Promise<ConversationResponse> {
    const id = requireId('conversationId', conversationId);
    return this.http.request('POST', `/v1/conversations/${id}/items`, { body: params });
  }

  /** Delete the items of a conversation. */
  delete(conversationId: string): Promise<ConversationResponse> {
    const id = requireId('conversationId', conversationId);
    return this.http.request('DELETE', `/v1/conversations/${id}/items`);
  }
}

/** Stored conversations: `/v1/conversations`. */
export class ConversationsResource {
  readonly items: ConversationItemsResource;

  constructor(private readonly http: ResourceTransport) {
    this.items = new ConversationItemsResource(http);
  }

  /** Create a stored conversation. */
  create(params: CreateConversationParams = {}): Promise<Conversation> {
    return this.http.request('POST', '/v1/conversations', { body: params });
  }

  /** List stored conversations. */
  list(params?: ListConversationsParams): Promise<ConversationResponse> {
    return this.http.request('GET', '/v1/conversations', { query: params });
  }

  /** Retrieve one stored conversation. */
  retrieve(conversationId: string): Promise<Conversation> {
    const id = requireId('conversationId', conversationId);
    return this.http.request('GET', `/v1/conversations/${id}`);
  }

  /** Delete a stored conversation. */
  delete(conversationId: string): Promise<ConversationResponse> {
    const id = requireId('conversationId', conversationId);
    return this.http.request('DELETE', `/v1/conversations/${id}`);
  }

  /** Compact a conversation's history. */
  compact(conversationId: string, params: Record<string, unknown> = {}): Promise<ConversationResponse> {
    const id = requireId('conversationId', conversationId);
    return this.http.request('POST', `/v1/conversations/${id}/compact`, { body: params });
  }

  /** Close an open turn of a conversation. */
  closeTurn(conversationId: string, turnId: string, params: Record<string, unknown> = {}): Promise<ConversationResponse> {
    const id = requireId('conversationId', conversationId);
    const turn = requireId('turnId', turnId);
    return this.http.request('POST', `/v1/conversations/${id}/turns/${turn}/close`, { body: params });
  }
}
