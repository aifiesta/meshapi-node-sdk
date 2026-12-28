import type {
  AddConversationItemsParams,
  CompactConversationParams,
  Conversation,
  ConversationListParams,
  ConversationResponse,
  CreateConversationParams,
} from '../conversation-types.js';

/** Minimal transport contract used by this resource. */
export interface ConversationsTransport {
  request<T>(
    method: 'GET' | 'POST' | 'DELETE',
    path: string,
    options?: { body?: unknown; query?: Record<string, string | number | boolean | undefined> },
  ): Promise<T>;
}

const enc = encodeURIComponent;

/**
 * Stored conversations: create, read, list and delete conversations and their items.
 */
export class ConversationsResource {
  constructor(private readonly http: ConversationsTransport) {}

  /** Create a conversation. `POST /v1/conversations` */
  create(params: CreateConversationParams = {}): Promise<Conversation> {
    return this.http.request<Conversation>('POST', '/v1/conversations', { body: params });
  }

  /** List conversations. `GET /v1/conversations` */
  list(params: ConversationListParams = {}): Promise<ConversationResponse> {
    return this.http.request<ConversationResponse>('GET', '/v1/conversations', { query: params });
  }

  /** Get one conversation. `GET /v1/conversations/{conversation_id}` */
  retrieve(conversationId: string): Promise<Conversation> {
    return this.http.request<Conversation>('GET', `/v1/conversations/${enc(conversationId)}`);
  }

  /** Delete a conversation. `DELETE /v1/conversations/{conversation_id}` */
  delete(conversationId: string): Promise<ConversationResponse> {
    return this.http.request<ConversationResponse>('DELETE', `/v1/conversations/${enc(conversationId)}`);
  }

  /** List items. `GET /v1/conversations/{conversation_id}/items` */
  listItems(conversationId: string, params: ConversationListParams = {}): Promise<ConversationResponse> {
    return this.http.request<ConversationResponse>('GET', `/v1/conversations/${enc(conversationId)}/items`, {
      query: params,
    });
  }

  /** Append items. `POST /v1/conversations/{conversation_id}/items` */
  addItems(conversationId: string, params: AddConversationItemsParams): Promise<ConversationResponse> {
    return this.http.request<ConversationResponse>('POST', `/v1/conversations/${enc(conversationId)}/items`, {
      body: params,
    });
  }

  /** Delete items. `DELETE /v1/conversations/{conversation_id}/items` */
  deleteItems(conversationId: string): Promise<ConversationResponse> {
    return this.http.request<ConversationResponse>('DELETE', `/v1/conversations/${enc(conversationId)}/items`);
  }

  /** Summarise older items. `POST /v1/conversations/{conversation_id}/compact` */
  compact(conversationId: string, params: CompactConversationParams = {}): Promise<ConversationResponse> {
    return this.http.request<ConversationResponse>('POST', `/v1/conversations/${enc(conversationId)}/compact`, {
      body: params,
    });
  }

  /** Close a turn. `POST /v1/conversations/{conversation_id}/turns/{turn_id}/close` */
  closeTurn(conversationId: string, turnId: string): Promise<ConversationResponse> {
    return this.http.request<ConversationResponse>(
      'POST',
      `/v1/conversations/${enc(conversationId)}/turns/${enc(turnId)}/close`,
    );
  }
}
