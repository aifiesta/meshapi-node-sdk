import type {
  ConversationActionResponse,
  ConversationListResponse,
  ConversationRequestOptions,
  CreateMemoryBindingRequest,
  ListMemoryBindingsParams,
  MemoryBinding,
  MemoryBindingPreview,
  ResourceTransport,
} from '../types-conversations';

const enc = encodeURIComponent;

function headersFor(options?: ConversationRequestOptions): Record<string, string> | undefined {
  if (!options) return undefined;
  const headers: Record<string, string> = { ...(options.headers ?? {}) };
  if (options.endUser !== undefined) headers['X-Mesh-End-User'] = options.endUser;
  return Object.keys(headers).length ? headers : undefined;
}

/** Memory bindings: `/v1/memories/bindings`, plus copying a memory to the org. */
export class MemoryBindingsResource {
  constructor(private readonly http: ResourceTransport) {}

  /** List memory bindings. `GET /v1/memories/bindings`. */
  list(params?: ListMemoryBindingsParams, options?: ConversationRequestOptions): Promise<ConversationListResponse<MemoryBinding>> {
    return this.http.request('GET', '/v1/memories/bindings', { query: params, headers: headersFor(options) });
  }

  /** Bind a memory to an org, team, project or key. `POST /v1/memories/bindings`. */
  create(body: CreateMemoryBindingRequest, options?: ConversationRequestOptions): Promise<MemoryBinding> {
    return this.http.request('POST', '/v1/memories/bindings', { body, headers: headersFor(options) });
  }

  /** Preview a binding without saving it. `POST /v1/memories/bindings/preview`. */
  preview(body: CreateMemoryBindingRequest, options?: ConversationRequestOptions): Promise<MemoryBindingPreview> {
    return this.http.request('POST', '/v1/memories/bindings/preview', { body, headers: headersFor(options) });
  }

  /** Remove a binding. `DELETE /v1/memories/bindings/{binding_id}`. */
  delete(bindingId: string, options?: ConversationRequestOptions): Promise<ConversationActionResponse> {
    return this.http.request('DELETE', `/v1/memories/bindings/${enc(bindingId)}`, { headers: headersFor(options) });
  }

  /** Copy a memory to the organization. `POST /v1/memories/{slug_or_id}/copy-to-org`. */
  copyToOrg(slugOrId: string, body: Record<string, unknown> = {}, options?: ConversationRequestOptions): Promise<ConversationActionResponse> {
    return this.http.request('POST', `/v1/memories/${enc(slugOrId)}/copy-to-org`, { body, headers: headersFor(options) });
  }
}
