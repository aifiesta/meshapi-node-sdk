import type { HttpClient } from '../http.js';

// ---------------------------------------------------------------------------
// Memory bindings types (/v1/memories/bindings)
// ---------------------------------------------------------------------------

/** A binding attaches a memory to an org, team, project or key. */
export interface MemoryBinding {
  id: string;
  [key: string]: unknown;
}

/** Body for `POST /v1/memories/bindings` and `POST /v1/memories/bindings/preview`. */
export interface MemoryBindingCreateParams {
  [key: string]: unknown;
}

/** Query for `GET /v1/memories/bindings`. */
export interface MemoryBindingListParams {
  [key: string]: string | number | boolean | undefined;
}

export interface MemoryBindingList {
  data: MemoryBinding[];
  [key: string]: unknown;
}

function seg(value: string, name: string): string {
  if (!value) {
    throw new Error(`${name} is required`);
  }
  return encodeURIComponent(value);
}

/** Memory bindings and org copy: `/v1/memories/bindings`, `/v1/memories/{slug_or_id}/copy-to-org`. */
export class MemoryBindingsResource {
  constructor(private readonly http: HttpClient) {}

  /** List bindings. `GET /v1/memories/bindings` */
  list(params: MemoryBindingListParams = {}): Promise<MemoryBindingList> {
    return this.http.request<MemoryBindingList>('GET', '/v1/memories/bindings', { query: params });
  }

  /** Create a binding. `POST /v1/memories/bindings` */
  create(params: MemoryBindingCreateParams): Promise<MemoryBinding> {
    return this.http.request<MemoryBinding>('POST', '/v1/memories/bindings', { body: params });
  }

  /** Preview a binding without saving it. `POST /v1/memories/bindings/preview` */
  preview(params: MemoryBindingCreateParams): Promise<unknown> {
    return this.http.request<unknown>('POST', '/v1/memories/bindings/preview', { body: params });
  }

  /** Delete a binding. `DELETE /v1/memories/bindings/{binding_id}` */
  delete(bindingId: string): Promise<unknown> {
    return this.http.request<unknown>('DELETE', `/v1/memories/bindings/${seg(bindingId, 'bindingId')}`);
  }

  /** Copy a memory to the organization. `POST /v1/memories/{slug_or_id}/copy-to-org` */
  copyToOrg(slugOrId: string): Promise<unknown> {
    return this.http.request<unknown>('POST', `/v1/memories/${seg(slugOrId, 'slugOrId')}/copy-to-org`);
  }
}
