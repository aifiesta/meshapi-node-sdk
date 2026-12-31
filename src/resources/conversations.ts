import type {
  AddConversationItemsRequest,
  Conversation,
  ConversationActionResponse,
  ConversationItem,
  ConversationListResponse,
  ConversationRequestOptions,
  CreateConversationRequest,
  ListConversationsParams,
  ResourceTransport,
} from '../types-conversations';

function headersFor(options?: ConversationRequestOptions): Record<string, string> | undefined {
  if (!options) return undefined;
  const headers: Record<string, string> = { ...(options.headers ?? {}) };
  if (options.endUser !== undefined) headers['X-Mesh-End-User'] = options.endUser;
  return Object.keys(headers).length ? headers : undefined;
}

const enc = encodeURIComponent;

/**
 * Stored conversations: `/v1/conversations`.
 *
 * Pass a conversation id as `conversation` on chat completions, Responses or
 * Messages to read from and append to a stored chat.
 */
export class ConversationsResource {
  constructor(private readonly http: ResourceTransport) {}

  /** Create a stored conversation. `POST /v1/conversations`. */
  create(body: CreateConversationRequest = {}, options?: ConversationRequestOptions): Promise<Conversation> {
    return this.http.request<Conversation>('POST', '/v1/conversations', { body, headers: headersFor(options) });
  }

  /** List stored conversations. `GET /v1/conversations`. */
  list(params?: ListConversationsParams, options?: ConversationRequestOptions): Promise<ConversationListResponse<Conversation>> {
    return this.http.request('GET', '/v1/conversations', { query: params, headers: headersFor(options) });
  }

  /** Retrieve a stored conversation. `GET /v1/conversations/{conversation_id}`. */
  retrieve(conversationId: string, options?: ConversationRequestOptions): Promise<Conversation> {
    return this.http.request('GET', `/v1/conversations/${enc(conversationId)}`, { headers: headersFor(options) });
  }

  /** Delete a stored conversation. `DELETE /v1/conversations/{conversation_id}`. */
  delete(conversationId: string, options?: ConversationRequestOptions): Promise<ConversationActionResponse> {
    return this.http.request('DELETE', `/v1/conversations/${enc(conversationId)}`, { headers: headersFor(options) });
  }

  /** List items of a conversation. `GET /v1/conversations/{conversation_id}/items`. */
  listItems(
    conversationId: string,
    params?: ListConversationsParams,
    options?: ConversationRequestOptions,
  ): Promise<ConversationListResponse<ConversationItem>> {
    return this.http.request('GET', `/v1/conversations/${enc(conversationId)}/items`, {
      query: params,
      headers: headersFor(options),
    });
  }

  /** Add items to a conversation. `POST /v1/conversations/{conversation_id}/items`. */
  addItems(
    conversationId: string,
    body: AddConversationItemsRequest,
    options?: ConversationRequestOptions,
  ): Promise<ConversationActionResponse> {
    return this.http.request('POST', `/v1/conversations/${enc(conversationId)}/items`, {
      body,
      headers: headersFor(options),
    });
  }

  /** Delete items of a conversation. `DELETE /v1/conversations/{conversation_id}/items`. */
  deleteItems(
    conversationId: string,
    params?: ListConversationsParams,
    options?: ConversationRequestOptions,
  ): Promise<ConversationActionResponse> {
    return this.http.request('DELETE', `/v1/conversations/${enc(conversationId)}/items`, {
      query: params,
      headers: headersFor(options),
    });
  }

  /** Compact a conversation. `POST /v1/conversations/{conversation_id}/compact`. */
  compact(
    conversationId: string,
    body: Record<string, unknown> = {},
    options?: ConversationRequestOptions,
  ): Promise<ConversationActionResponse> {
    return this.http.request('POST', `/v1/conversations/${enc(conversationId)}/compact`, {
      body,
      headers: headersFor(options),
    });
  }

  /** Close a turn. `POST /v1/conversations/{conversation_id}/turns/{turn_id}/close`. */
  closeTurn(
    conversationId: string,
    turnId: string,
    body: Record<string, unknown> = {},
    options?: ConversationRequestOptions,
  ): Promise<ConversationActionResponse> {
    return this.http.request('POST', `/v1/conversations/${enc(conversationId)}/turns/${enc(turnId)}/close`, {
      body,
      headers: headersFor(options),
    });
  }
}
