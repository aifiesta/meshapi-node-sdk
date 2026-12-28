import type { HttpClient } from '../http';

// ---------------------------------------------------------------------------
// Conversations types
//
// The public spec adds the /v1/conversations operations but does not describe
// their request or response bodies in this change, so these shapes are kept
// open. Fields known from the API are typed; anything else is passed through.
// ---------------------------------------------------------------------------

/** A stored conversation. */
export interface Conversation {
  id: string;
  [key: string]: unknown;
}

/** An item stored in a conversation. */
export interface ConversationItem {
  [key: string]: unknown;
}

/** Body for `POST /v1/conversations`. */
export type ConversationCreateParams = Record<string, unknown>;

/** Body for `POST /v1/conversations/{conversation_id}/items`. */
export type ConversationItemsCreateParams = Record<string, unknown>;

/** Body for `POST /v1/conversations/{conversation_id}/compact`. */
export type ConversationCompactParams = Record<string, unknown>;

/** Body for `POST /v1/conversations/{conversation_id}/turns/{turn_id}/close`. */
export type ConversationTurnCloseParams = Record<string, unknown>;

/** Generic response for list and action endpoints whose shape is not yet published. */
export type ConversationResponse = Record<string, unknown>;

function seg(value: string, name: string): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new TypeError(`${name} must be a non-empty string`);
  }
  return encodeURIComponent(value);
}

/**
 * Stored conversations: `/v1/conversations`.
 *
 * A stored conversation keeps its history on MeshAPI so later requests can
 * refer to it with the `conversation` field on chat completions, Responses
 * and Messages requests.
 *
 * Errors you may see:
 * - `403` when your organization does not have stored conversations enabled.
 * - `429 rate_limit_exceeded` (with `Retry-After`) when too many calls for
 *   your organization are in progress at once.
 * - `409 conversation_too_large` when a conversation holds too many content
 *   parts after its summary.
 */
export class ConversationsResource {
  constructor(private readonly http: HttpClient) {}

  /** Create a conversation. `POST /v1/conversations` */
  create(params: ConversationCreateParams = {}): Promise<Conversation> {
    return this.http.request<Conversation>('POST', '/v1/conversations', { body: params });
  }

  /** List conversations. `GET /v1/conversations` */
  list(): Promise<ConversationResponse> {
    return this.http.request<ConversationResponse>('GET', '/v1/conversations');
  }

  /** Retrieve a conversation. `GET /v1/conversations/{conversation_id}` */
  retrieve(conversationId: string): Promise<Conversation> {
    return this.http.request<Conversation>(
      'GET',
      `/v1/conversations/${seg(conversationId, 'conversationId')}`,
    );
  }

  /** Delete a conversation. `DELETE /v1/conversations/{conversation_id}` */
  delete(conversationId: string): Promise<ConversationResponse> {
    return this.http.request<ConversationResponse>(
      'DELETE',
      `/v1/conversations/${seg(conversationId, 'conversationId')}`,
    );
  }

  /** List the items of a conversation. `GET /v1/conversations/{conversation_id}/items` */
  listItems(conversationId: string): Promise<ConversationResponse> {
    return this.http.request<ConversationResponse>(
      'GET',
      `/v1/conversations/${seg(conversationId, 'conversationId')}/items`,
    );
  }

  /** Add items to a conversation. `POST /v1/conversations/{conversation_id}/items` */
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

  /** Delete the items of a conversation. `DELETE /v1/conversations/{conversation_id}/items` */
  deleteItems(conversationId: string): Promise<ConversationResponse> {
    return this.http.request<ConversationResponse>(
      'DELETE',
      `/v1/conversations/${seg(conversationId, 'conversationId')}/items`,
    );
  }

  /** Compact a conversation. `POST /v1/conversations/{conversation_id}/compact` */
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
   * Close a turn of a conversation.
   * `POST /v1/conversations/{conversation_id}/turns/{turn_id}/close`
   */
  closeTurn(
    conversationId: string,
    turnId: string,
    params: ConversationTurnCloseParams = {},
  ): Promise<ConversationResponse> {
    return this.http.request<ConversationResponse>(
      'POST',
      `/v1/conversations/${seg(conversationId, 'conversationId')}/turns/${seg(turnId, 'turnId')}/close`,
      { body: params },
    );
  }
}
