import type {
  CreateMemoryBindingParams,
  MemoryBinding,
  MemoryBindingListParams,
  MemoryBindingResponse,
} from '../conversation-types.js';
import type { ConversationsTransport } from './conversations.js';

const enc = encodeURIComponent;

/**
 * Memory bindings: attach memories to an org, team, project or key, and copy a memory to the org.
 */
export class MemoryBindingsResource {
  constructor(private readonly http: ConversationsTransport) {}

  /** List bindings. `GET /v1/memories/bindings` */
  list(params: MemoryBindingListParams = {}): Promise<MemoryBindingResponse> {
    return this.http.request<MemoryBindingResponse>('GET', '/v1/memories/bindings', { query: params });
  }

  /** Create a binding. `POST /v1/memories/bindings` */
  create(params: CreateMemoryBindingParams): Promise<MemoryBinding> {
    return this.http.request<MemoryBinding>('POST', '/v1/memories/bindings', { body: params });
  }

  /** Preview which memories a binding would apply. `POST /v1/memories/bindings/preview` */
  preview(params: CreateMemoryBindingParams): Promise<MemoryBindingResponse> {
    return this.http.request<MemoryBindingResponse>('POST', '/v1/memories/bindings/preview', { body: params });
  }

  /** Delete a binding. `DELETE /v1/memories/bindings/{binding_id}` */
  delete(bindingId: string): Promise<MemoryBindingResponse> {
    return this.http.request<MemoryBindingResponse>('DELETE', `/v1/memories/bindings/${enc(bindingId)}`);
  }

  /** Copy a memory to the organization. `POST /v1/memories/{slug_or_id}/copy-to-org` */
  copyToOrg(slugOrId: string): Promise<MemoryBindingResponse> {
    return this.http.request<MemoryBindingResponse>('POST', `/v1/memories/${enc(slugOrId)}/copy-to-org`);
  }
}
