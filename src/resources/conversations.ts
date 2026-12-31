import type { HttpClient } from '../http';

// ---------------------------------------------------------------------------
// Conversations types
// ---------------------------------------------------------------------------

/** Query parameters accepted by list-style conversation calls. */
export type ConversationQuery = Record<string, string | number | boolean | undefined>;

/** Body sent when creating a stored conversation. */
export type ConversationCreateParams = Record<string, unknown>;

/** Body sent when adding items to a stored conversation. */
export type ConversationItemsCreateParams = Record<string, unknown>;

/** Body sent when compacting a stored conversation. */
export type ConversationCompactParams = Record<string, unknown>;

/** A stored conversation as returned by the API. */
export interface Conversation {
  id?: string;
  [key: string]: unknown;
}

/** A generic JSON response from a conversation endpoint. */
export type ConversationResponse = Record<string, unknown>;

// ---------------------------------------------------------------------------
// Resource
// ---------------------------------------------------------------------------

function seg(value: string, name: string): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new TypeError(`${name} must be a non-empty string`);
  }
  return encodeURIComponent(value);
}

/**
 * Stored conversations: `/v1/conversations`.
 *
 * A stored conversation keeps its items on the gateway, so later chat,
 * Responses and Messages calls can refer to it by id instead of resending
 * the whole history.
 */
export class ConversationsResource {
  constructor(private readonly http: HttpClient) {}

  /** Create a conversation. `POST /v1/conversations`. */
  create(params: ConversationCreateParams = {}): Promise<Conversation> {
    return this.http.request<Conversation>('POST', '/v1/conversations', { body: params });
  }

  /** List conversations. `GET /v1/conversations`. */
  list(query?: ConversationQuery): Promise<ConversationResponse> {
    return this.http.request<ConversationResponse>('GET', '/v1/conversations', { query });
  }

  /** Retrieve one conversation. `GET /v1/conversations/{conversation_id}`. */
  retrieve(conversationId: string): Promise<Conversation> {
    return this.http.request<Conversation>(
      'GET',
      `/v1/conversations/${seg(conversationId, 'conversationId')}`,
    );
  }

  /** Delete a conversation. `DELETE /v1/conversations/{conversation_id}`. */
  delete(conversationId: string): Promise<ConversationResponse> {
    return this.http.request<ConversationResponse>(
      'DELETE',
      `/v1/conversations/${seg(conversationId, 'conversationId')}`,
    );
  }

  /** List the items of a conversation. `GET /v1/conversations/{conversation_id}/items`. */
  listItems(conversationId: string, query?: ConversationQuery): Promise<ConversationResponse> {
    return this.http.request<ConversationResponse>(
      'GET',
      `/v1/conversations/${seg(conversationId, 'conversationId')}/items`,
      { query },
    );
  }

  /** Add items to a conversation. `POST /v1/conversations/{conversation_id}/items`. */
  createItems(
    conversationId: string,
    params: ConversationItemsCreateParams,
  ): Promise<ConversationResponse> {
    return this.http.request<ConversationResponse>(
      'POST',
      `/v1/conversations/${seg(conversationId, 'conversationId')}/items`,
      { body: params },
    );
  }

  /** Delete the items of a conversation. `DELETE /v1/conversations/{conversation_id}/items`. */
  deleteItems(conversationId: string, query?: ConversationQuery): Promise<ConversationResponse> {
    return this.http.request<ConversationResponse>(
      'DELETE',
      `/v1/conversations/${seg(conversationId, 'conversationId')}/items`,
      { query },
    );
  }

  /** Compact a conversation. `POST /v1/conversations/{conversation_id}/compact`. */
  compact(
    conversationId: string,
    params: ConversationCompactParams = {},
  ): Promise<ConversationResponse> {
    return this.http.request<ConversationResponse>(
      'POST',
      `/v1/conversations/${seg(conversationId, 'conversationId')}/compact`,
      { body: params },
    );
  }

  /**
   * Close an open turn of a conversation.
   * `POST /v1/conversations/{conversation_id}/turns/{turn_id}/close`.
   */
  closeTurn(conversationId: string, turnId: string): Promise<ConversationResponse> {
    return this.http.request<ConversationResponse>(
      'POST',
      `/v1/conversations/${seg(conversationId, 'conversationId')}/turns/${seg(turnId, 'turnId')}/close`,
      { body: {} },
    );
  }
}
