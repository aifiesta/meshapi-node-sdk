import type { HttpClient } from '../http.js';

// ---------------------------------------------------------------------------
// Conversations types (/v1/conversations)
// ---------------------------------------------------------------------------

/** A stored conversation. Fields beyond `id` follow the API response as-is. */
export interface Conversation {
  id: string;
  [key: string]: unknown;
}

/** A single item (message or content part) stored in a conversation. */
export interface ConversationItem {
  id?: string;
  [key: string]: unknown;
}

/** Body for `POST /v1/conversations`. */
export interface ConversationCreateParams {
  [key: string]: unknown;
}

/** Query for `GET /v1/conversations` and `GET /v1/conversations/{id}/items`. */
export interface ConversationListParams {
  limit?: number;
  after?: string;
  [key: string]: string | number | boolean | undefined;
}

/** Body for `POST /v1/conversations/{conversation_id}/items`. */
export interface ConversationItemsCreateParams {
  items?: ConversationItem[];
  [key: string]: unknown;
}

/** Body for `POST /v1/conversations/{conversation_id}/compact`. */
export interface ConversationCompactParams {
  [key: string]: unknown;
}

/** Generic list envelope returned by list endpoints. */
export interface ConversationList<T> {
  data: T[];
  [key: string]: unknown;
}

function seg(value: string, name: string): string {
  if (!value) {
    throw new Error(`${name} is required`);
  }
  return encodeURIComponent(value);
}

/**
 * Stored conversations: `/v1/conversations`.
 *
 * A conversation keeps chat history on the server so later calls to chat
 * completions, Messages and Responses can reference it with the
 * `conversation` field.
 *
 * Notes:
 * - When you send `X-Mesh-User-Token`, reads and deletes also need
 *   `X-Mesh-End-User`; otherwise the API answers 422.
 * - Writes with an unusable `X-Mesh-User-Token` and no end user in the body
 *   answer 422 before anything is stored.
 * - Busy organizations can receive 429 `rate_limit_exceeded` with
 *   `Retry-After: 1`.
 * - A very large conversation can answer 409 `conversation_too_large`;
 *   call {@link ConversationsResource.compact} to shrink it.
 */
export class ConversationsResource {
  constructor(private readonly http: HttpClient) {}

  /** Create a conversation. `POST /v1/conversations` */
  create(params: ConversationCreateParams = {}): Promise<Conversation> {
    return this.http.request<Conversation>('POST', '/v1/conversations', { body: params });
  }

  /** List conversations. `GET /v1/conversations` */
  list(params: ConversationListParams = {}): Promise<ConversationList<Conversation>> {
    return this.http.request<ConversationList<Conversation>>('GET', '/v1/conversations', { query: params });
  }

  /** Retrieve one conversation. `GET /v1/conversations/{conversation_id}` */
  retrieve(conversationId: string): Promise<Conversation> {
    return this.http.request<Conversation>('GET', `/v1/conversations/${seg(conversationId, 'conversationId')}`);
  }

  /** Delete a conversation. `DELETE /v1/conversations/{conversation_id}` */
  delete(conversationId: string): Promise<unknown> {
    return this.http.request<unknown>('DELETE', `/v1/conversations/${seg(conversationId, 'conversationId')}`);
  }

  /** List items in a conversation. `GET /v1/conversations/{conversation_id}/items` */
  listItems(conversationId: string, params: ConversationListParams = {}): Promise<ConversationList<ConversationItem>> {
    return this.http.request<ConversationList<ConversationItem>>(
      'GET',
      `/v1/conversations/${seg(conversationId, 'conversationId')}/items`,
      { query: params },
    );
  }

  /** Add items to a conversation. `POST /v1/conversations/{conversation_id}/items` */
  addItems(conversationId: string, params: ConversationItemsCreateParams): Promise<unknown> {
    return this.http.request<unknown>(
      'POST',
      `/v1/conversations/${seg(conversationId, 'conversationId')}/items`,
      { body: params },
    );
  }

  /** Delete the items of a conversation. `DELETE /v1/conversations/{conversation_id}/items` */
  deleteItems(conversationId: string): Promise<unknown> {
    return this.http.request<unknown>('DELETE', `/v1/conversations/${seg(conversationId, 'conversationId')}/items`);
  }

  /** Summarize earlier history to shrink a conversation. `POST /v1/conversations/{conversation_id}/compact` */
  compact(conversationId: string, params: ConversationCompactParams = {}): Promise<unknown> {
    return this.http.request<unknown>(
      'POST',
      `/v1/conversations/${seg(conversationId, 'conversationId')}/compact`,
      { body: params },
    );
  }

  /** Close an open turn. `POST /v1/conversations/{conversation_id}/turns/{turn_id}/close` */
  closeTurn(conversationId: string, turnId: string): Promise<unknown> {
    return this.http.request<unknown>(
      'POST',
      `/v1/conversations/${seg(conversationId, 'conversationId')}/turns/${seg(turnId, 'turnId')}/close`,
    );
  }
}
