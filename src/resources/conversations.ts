import type { HttpClient } from '../http.js';

// ---------------------------------------------------------------------------
// Conversations types
// ---------------------------------------------------------------------------

/**
 * A stored conversation. The field set is defined by the API; the SDK keeps
 * it open so new fields are passed through unchanged.
 */
export interface Conversation {
  [key: string]: unknown;
}

/** A page of conversations returned by `GET /v1/conversations`. */
export interface ConversationList {
  [key: string]: unknown;
}

/** A single item stored in a conversation. */
export interface ConversationItem {
  [key: string]: unknown;
}

/** A page of items returned by `GET /v1/conversations/{conversation_id}/items`. */
export interface ConversationItemList {
  [key: string]: unknown;
}

/** Body for `POST /v1/conversations`. */
export type ConversationCreateParams = Record<string, unknown>;

/** Query parameters for `GET /v1/conversations`. */
export type ConversationListParams = Record<string, string | number | boolean | undefined>;

/** Body for `POST /v1/conversations/{conversation_id}/items`. */
export type ConversationItemCreateParams = Record<string, unknown>;

/** Query parameters for `GET /v1/conversations/{conversation_id}/items`. */
export type ConversationItemListParams = Record<string, string | number | boolean | undefined>;

/** Body for `POST /v1/conversations/{conversation_id}/compact`. */
export type ConversationCompactParams = Record<string, unknown>;

/** Generic response for delete, compact and close-turn operations. */
export interface ConversationOperationResult {
  [key: string]: unknown;
}

function seg(value: string, name: string): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new TypeError(`${name} must be a non-empty string`);
  }
  return encodeURIComponent(value);
}

/**
 * Items stored in a conversation.
 */
export class ConversationItemsResource {
  constructor(private readonly http: HttpClient) {}

  /**
   * Add items to a conversation.
   *
   * `POST /v1/conversations/{conversation_id}/items`
   */
  create(conversationId: string, params: ConversationItemCreateParams): Promise<ConversationItem | ConversationItemList> {
    return this.http.request<ConversationItem | ConversationItemList>({
      method: 'POST',
      path: `/v1/conversations/${seg(conversationId, 'conversationId')}/items`,
      body: params,
    });
  }

  /**
   * List the items of a conversation.
   *
   * `GET /v1/conversations/{conversation_id}/items`
   */
  list(conversationId: string, params?: ConversationItemListParams): Promise<ConversationItemList> {
    return this.http.request<ConversationItemList>({
      method: 'GET',
      path: `/v1/conversations/${seg(conversationId, 'conversationId')}/items`,
      query: params,
    });
  }

  /**
   * Delete the items of a conversation.
   *
   * `DELETE /v1/conversations/{conversation_id}/items`
   */
  delete(conversationId: string): Promise<ConversationOperationResult> {
    return this.http.request<ConversationOperationResult>({
      method: 'DELETE',
      path: `/v1/conversations/${seg(conversationId, 'conversationId')}/items`,
    });
  }
}

/**
 * Stored conversations (`/v1/conversations`).
 *
 * A stored conversation can also be referenced from chat completions,
 * Responses and Messages requests through their `conversation` field.
 *
 * When you send `X-Mesh-User-Token` on a read or delete, also send
 * `X-Mesh-End-User`; otherwise the API answers 422.
 */
export class ConversationsResource {
  readonly items: ConversationItemsResource;

  constructor(private readonly http: HttpClient) {
    this.items = new ConversationItemsResource(http);
  }

  /**
   * Create a conversation.
   *
   * `POST /v1/conversations`
   */
  create(params: ConversationCreateParams = {}): Promise<Conversation> {
    return this.http.request<Conversation>({
      method: 'POST',
      path: '/v1/conversations',
      body: params,
    });
  }

  /**
   * List conversations.
   *
   * `GET /v1/conversations`
   */
  list(params?: ConversationListParams): Promise<ConversationList> {
    return this.http.request<ConversationList>({
      method: 'GET',
      path: '/v1/conversations',
      query: params,
    });
  }

  /**
   * Retrieve a conversation.
   *
   * `GET /v1/conversations/{conversation_id}`
   */
  retrieve(conversationId: string): Promise<Conversation> {
    return this.http.request<Conversation>({
      method: 'GET',
      path: `/v1/conversations/${seg(conversationId, 'conversationId')}`,
    });
  }

  /**
   * Delete a conversation.
   *
   * `DELETE /v1/conversations/{conversation_id}`
   */
  delete(conversationId: string): Promise<ConversationOperationResult> {
    return this.http.request<ConversationOperationResult>({
      method: 'DELETE',
      path: `/v1/conversations/${seg(conversationId, 'conversationId')}`,
    });
  }

  /**
   * Compact a conversation.
   *
   * `POST /v1/conversations/{conversation_id}/compact`
   */
  compact(conversationId: string, params: ConversationCompactParams = {}): Promise<ConversationOperationResult> {
    return this.http.request<ConversationOperationResult>({
      method: 'POST',
      path: `/v1/conversations/${seg(conversationId, 'conversationId')}/compact`,
      body: params,
    });
  }

  /**
   * Close a turn of a conversation.
   *
   * `POST /v1/conversations/{conversation_id}/turns/{turn_id}/close`
   */
  closeTurn(conversationId: string, turnId: string): Promise<ConversationOperationResult> {
    return this.http.request<ConversationOperationResult>({
      method: 'POST',
      path: `/v1/conversations/${seg(conversationId, 'conversationId')}/turns/${seg(turnId, 'turnId')}/close`,
    });
  }
}
