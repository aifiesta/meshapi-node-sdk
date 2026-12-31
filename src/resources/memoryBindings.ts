/**
 * Memory bindings: `/v1/memories/bindings`, and copying a memory to the org.
 *
 * A binding attaches a memory to an org, team, project or key.
 */

import type { ResourceTransport } from './conversations.js';

// ---------------------------------------------------------------------------
// Memory bindings types
// ---------------------------------------------------------------------------

/** A memory binding. Only `id` is guaranteed; other fields are passed through. */
export interface MemoryBinding {
  id: string;
  [key: string]: unknown;
}

/** Body for `POST /v1/memories/bindings` and `POST /v1/memories/bindings/preview`. */
export interface CreateMemoryBindingParams {
  [key: string]: unknown;
}

/** Query for `GET /v1/memories/bindings`. */
export interface ListMemoryBindingsParams {
  [key: string]: string | number | boolean | undefined;
}

export type MemoryBindingResponse = Record<string, unknown>;

function requireId(name: string, value: string): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new TypeError(`${name} must be a non-empty string`);
  }
  return encodeURIComponent(value);
}

/** Memory bindings and org copy operations. */
export class MemoryBindingsResource {
  constructor(private readonly http: ResourceTransport) {}

  /** Create a memory binding. */
  create(params: CreateMemoryBindingParams): Promise<MemoryBinding> {
    return this.http.request('POST', '/v1/memories/bindings', { body: params });
  }

  /** Preview the effect of a binding without creating it. */
  preview(params: CreateMemoryBindingParams): Promise<MemoryBindingResponse> {
    return this.http.request('POST', '/v1/memories/bindings/preview', { body: params });
  }

  /** List memory bindings. */
  list(params?: ListMemoryBindingsParams): Promise<MemoryBindingResponse> {
    return this.http.request('GET', '/v1/memories/bindings', { query: params });
  }

  /** Delete a memory binding. */
  delete(bindingId: string): Promise<MemoryBindingResponse> {
    const id = requireId('bindingId', bindingId);
    return this.http.request('DELETE', `/v1/memories/bindings/${id}`);
  }

  /** Copy a memory, by slug or id, to the organization. */
  copyToOrg(slugOrId: string, params: Record<string, unknown> = {}): Promise<MemoryBindingResponse> {
    const id = requireId('slugOrId', slugOrId);
    return this.http.request('POST', `/v1/memories/${id}/copy-to-org`, { body: params });
  }
}
