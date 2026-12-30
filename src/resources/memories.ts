import type { HttpClient } from '../http.js';

// ---------------------------------------------------------------------------
// Memory bindings types
// ---------------------------------------------------------------------------

/** A binding that attaches a memory to an org, team, project or key. */
export interface MemoryBinding {
  [key: string]: unknown;
}

/** A page of bindings returned by `GET /v1/memories/bindings`. */
export interface MemoryBindingList {
  [key: string]: unknown;
}

/** Body for `POST /v1/memories/bindings`. */
export type MemoryBindingCreateParams = Record<string, unknown>;

/** Body for `POST /v1/memories/bindings/preview`. */
export type MemoryBindingPreviewParams = Record<string, unknown>;

/** Query parameters for `GET /v1/memories/bindings`. */
export type MemoryBindingListParams = Record<string, string | number | boolean | undefined>;

/** Response of `POST /v1/memories/bindings/preview`. */
export interface MemoryBindingPreview {
  [key: string]: unknown;
}

/** Generic response for delete and copy operations. */
export interface MemoryOperationResult {
  [key: string]: unknown;
}

function seg(value: string, name: string): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new TypeError(`${name} must be a non-empty string`);
  }
  return encodeURIComponent(value);
}

/**
 * Memory bindings (`/v1/memories/bindings`).
 */
export class MemoryBindingsResource {
  constructor(private readonly http: HttpClient) {}

  /**
   * Create a memory binding.
   *
   * `POST /v1/memories/bindings`
   */
  create(params: MemoryBindingCreateParams): Promise<MemoryBinding> {
    return this.http.request<MemoryBinding>({
      method: 'POST',
      path: '/v1/memories/bindings',
      body: params,
    });
  }

  /**
   * List memory bindings.
   *
   * `GET /v1/memories/bindings`
   */
  list(params?: MemoryBindingListParams): Promise<MemoryBindingList> {
    return this.http.request<MemoryBindingList>({
      method: 'GET',
      path: '/v1/memories/bindings',
      query: params,
    });
  }

  /**
   * Preview which memories a binding would apply, without creating it.
   *
   * `POST /v1/memories/bindings/preview`
   */
  preview(params: MemoryBindingPreviewParams): Promise<MemoryBindingPreview> {
    return this.http.request<MemoryBindingPreview>({
      method: 'POST',
      path: '/v1/memories/bindings/preview',
      body: params,
    });
  }

  /**
   * Delete a memory binding.
   *
   * `DELETE /v1/memories/bindings/{binding_id}`
   */
  delete(bindingId: string): Promise<MemoryOperationResult> {
    return this.http.request<MemoryOperationResult>({
      method: 'DELETE',
      path: `/v1/memories/bindings/${seg(bindingId, 'bindingId')}`,
    });
  }
}

/**
 * Memories (`/v1/memories`).
 */
export class MemoriesResource {
  readonly bindings: MemoryBindingsResource;

  constructor(private readonly http: HttpClient) {
    this.bindings = new MemoryBindingsResource(http);
  }

  /**
   * Copy a memory to the organization.
   *
   * `POST /v1/memories/{slug_or_id}/copy-to-org`
   */
  copyToOrg(slugOrId: string): Promise<MemoryOperationResult> {
    return this.http.request<MemoryOperationResult>({
      method: 'POST',
      path: `/v1/memories/${seg(slugOrId, 'slugOrId')}/copy-to-org`,
    });
  }
}
