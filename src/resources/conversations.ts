/**
 * Conversations resource: stored chats on `/v1/conversations`.
 *
 * Stored chats are enabled per organization. Calls from an organization
 * without stored chats are refused by the API (403).
 */

/** Minimal transport contract used by this resource. */
export interface ConversationsTransport {
  request<T>(options: {
    method: 'GET' | 'POST' | 'DELETE';
    path: string;
    body?: unknown;
    query?: Record<string, string | number | boolean | undefined>;
  }): Promise<T>;
}

// ---------------------------------------------------------------------------
// Conversation types
// ---------------------------------------------------------------------------

/** A stored conversation. Fields beyond `id` follow the API response. */
export interface Conversation {
  id: string;
  [key: string]: unknown;
}

/** Body for `POST /v1/conversations`. */
export interface CreateConversationRequest {
  [key: string]: unknown;
}

/** Query parameters for list calls. Passed through to the API as given. */
export type ConversationListParams = Record<string, string | number | boolean | undefined>;

/** A list response from the conversations endpoints. */
export interface ConversationList<T = Conversation> {
  data?: T[];
  [key: string]: unknown;
}

/** An item stored in a conversation. */
export interface ConversationItem {
  id?: string;
  [key: string]: unknown;
}

/** Body for `POST /v1/conversations/{conversation_id}/items`. */
export interface CreateConversationItemsRequest {
  [key: string]: unknown;
}

/** Body for `POST /v1/conversations/{conversation_id}/compact`. */
export interface CompactConversationRequest {
  [key: string]: unknown;
}

/** Generic response for delete, compact and close calls. */
export interface ConversationActionResponse {
  [key: string]: unknown;
}

function seg(value: string, name: string): string {
  if (!value) throw new Error(`${name} is required`);
  return encodeURIComponent(value);
}

/** Items inside one conversation: `/v1/conversations/{conversation_id}/items`. */
export class ConversationItemsResource {
  constructor(private readonly http: ConversationsTransport) {}

  /** List the items stored in a conversation. */
  list(conversationId: string, params?: ConversationListParams): Promise<ConversationList<ConversationItem>> {
    return this.http.request({
      method: 'GET',
      path: `/v1/conversations/${seg(conversationId, 'conversationId')}/items`,
      query: params,
    });
  }

  /** Add items to a conversation. */
  create(conversationId: string, body: CreateConversationItemsRequest): Promise<ConversationList<ConversationItem>> {
    return this.http.request({
      method: 'POST',
      path: `/v1/conversations/${seg(conversationId, 'conversationId')}/items`,
      body,
    });
  }

  /** Delete the items of a conversation. */
  delete(conversationId: string): Promise<ConversationActionResponse> {
    return this.http.request({
      method: 'DELETE',
      path: `/v1/conversations/${seg(conversationId, 'conversationId')}/items`,
    });
  }
}

/** `/v1/conversations` endpoints. */
export class ConversationsResource {
  readonly items: ConversationItemsResource;

  constructor(private readonly http: ConversationsTransport) {
    this.items = new ConversationItemsResource(http);
  }

  /** List stored conversations. */
  list(params?: ConversationListParams): Promise<ConversationList> {
    return this.http.request({ method: 'GET', path: '/v1/conversations', query: params });
  }

  /** Create a stored conversation. */
  create(body: CreateConversationRequest = {}): Promise<Conversation> {
    return this.http.request({ method: 'POST', path: '/v1/conversations', body });
  }

  /** Get one conversation by id. */
  retrieve(conversationId: string): Promise<Conversation> {
    return this.http.request({
      method: 'GET',
      path: `/v1/conversations/${seg(conversationId, 'conversationId')}`,
    });
  }

  /** Delete a conversation. */
  delete(conversationId: string): Promise<ConversationActionResponse> {
    return this.http.request({
      method: 'DELETE',
      path: `/v1/conversations/${seg(conversationId, 'conversationId')}`,
    });
  }

  /** Compact a conversation's stored history. */
  compact(conversationId: string, body: CompactConversationRequest = {}): Promise<ConversationActionResponse> {
    return this.http.request({
      method: 'POST',
      path: `/v1/conversations/${seg(conversationId, 'conversationId')}/compact`,
      body,
    });
  }

  /** Close one turn of a conversation. */
  closeTurn(conversationId: string, turnId: string): Promise<ConversationActionResponse> {
    return this.http.request({
      method: 'POST',
      path: `/v1/conversations/${seg(conversationId, 'conversationId')}/turns/${seg(turnId, 'turnId')}/close`,
    });
  }
}
