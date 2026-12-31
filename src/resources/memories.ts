import type { HttpClient } from '../http';

// ---------------------------------------------------------------------------
// Memory binding types
// ---------------------------------------------------------------------------

/** Query parameters accepted by `GET /v1/memories/bindings`. */
export type MemoryBindingQuery = Record<string, string | number | boolean | undefined>;

/** Body sent when creating or previewing a memory binding. */
export type MemoryBindingCreateParams = Record<string, unknown>;

/** Body sent when copying a memory to the organization. */
export type MemoryCopyToOrgParams = Record<string, unknown>;

/** A memory binding as returned by the API. */
export interface MemoryBinding {
  id?: string;
  [key: string]: unknown;
}

/** A memory as returned by the API. `can_edit` says whether the caller may edit it. */
export interface MemoryRecord {
  can_edit?: boolean;
  [key: string]: unknown;
}

/** A generic JSON response from a memory endpoint. */
export type MemoryResponse = Record<string, unknown>;

// ---------------------------------------------------------------------------
// Resource
// ---------------------------------------------------------------------------

function seg(value: string, name: string): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new TypeError(`${name} must be a non-empty string`);
  }
  return encodeURIComponent(value);
}

/** Memory bindings and memory copy: `/v1/memories`. */
export class MemoriesResource {
  constructor(private readonly http: HttpClient) {}

  /** List memory bindings. `GET /v1/memories/bindings`. */
  listBindings(query?: MemoryBindingQuery): Promise<MemoryResponse> {
    return this.http.request<MemoryResponse>('GET', '/v1/memories/bindings', { query });
  }

  /** Create a memory binding. `POST /v1/memories/bindings`. */
  createBinding(params: MemoryBindingCreateParams): Promise<MemoryBinding> {
    return this.http.request<MemoryBinding>('POST', '/v1/memories/bindings', { body: params });
  }

  /** Preview which memories a binding would apply. `POST /v1/memories/bindings/preview`. */
  previewBinding(params: MemoryBindingCreateParams): Promise<MemoryResponse> {
    return this.http.request<MemoryResponse>('POST', '/v1/memories/bindings/preview', {
      body: params,
    });
  }

  /** Delete a memory binding. `DELETE /v1/memories/bindings/{binding_id}`. */
  deleteBinding(bindingId: string): Promise<MemoryResponse> {
    return this.http.request<MemoryResponse>(
      'DELETE',
      `/v1/memories/bindings/${seg(bindingId, 'bindingId')}`,
    );
  }

  /** Copy a memory to the organization. `POST /v1/memories/{slug_or_id}/copy-to-org`. */
  copyToOrg(slugOrId: string, params: MemoryCopyToOrgParams = {}): Promise<MemoryRecord> {
    return this.http.request<MemoryRecord>(
      'POST',
      `/v1/memories/${seg(slugOrId, 'slugOrId')}/copy-to-org`,
      { body: params },
    );
  }
}
