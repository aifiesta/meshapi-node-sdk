/**
 * Memory bindings and org copy: `/v1/memories/bindings` and
 * `/v1/memories/{slug_or_id}/copy-to-org`.
 *
 * A binding attaches a memory to an org, team, project or key.
 */

/** Minimal transport contract used by this resource. */
export interface MemoriesTransport {
  request<T>(options: {
    method: 'GET' | 'POST' | 'DELETE';
    path: string;
    body?: unknown;
    query?: Record<string, string | number | boolean | undefined>;
  }): Promise<T>;
}

// ---------------------------------------------------------------------------
// Memory binding types
// ---------------------------------------------------------------------------

/** A memory binding. Fields beyond `id` follow the API response. */
export interface MemoryBinding {
  id: string;
  [key: string]: unknown;
}

/** Body for `POST /v1/memories/bindings` and `/preview`. */
export interface CreateMemoryBindingRequest {
  [key: string]: unknown;
}

/** List response for `GET /v1/memories/bindings`. */
export interface MemoryBindingList {
  data?: MemoryBinding[];
  [key: string]: unknown;
}

/** Generic response for preview, delete and copy calls. */
export interface MemoryActionResponse {
  [key: string]: unknown;
}

function seg(value: string, name: string): string {
  if (!value) throw new Error(`${name} is required`);
  return encodeURIComponent(value);
}

/** `/v1/memories/bindings` endpoints. */
export class MemoryBindingsResource {
  constructor(private readonly http: MemoriesTransport) {}

  /** List memory bindings. */
  list(params?: Record<string, string | number | boolean | undefined>): Promise<MemoryBindingList> {
    return this.http.request({ method: 'GET', path: '/v1/memories/bindings', query: params });
  }

  /** Create a memory binding. */
  create(body: CreateMemoryBindingRequest): Promise<MemoryBinding> {
    return this.http.request({ method: 'POST', path: '/v1/memories/bindings', body });
  }

  /** Preview a memory binding without creating it. */
  preview(body: CreateMemoryBindingRequest): Promise<MemoryActionResponse> {
    return this.http.request({ method: 'POST', path: '/v1/memories/bindings/preview', body });
  }

  /** Delete a memory binding. */
  delete(bindingId: string): Promise<MemoryActionResponse> {
    return this.http.request({
      method: 'DELETE',
      path: `/v1/memories/bindings/${seg(bindingId, 'bindingId')}`,
    });
  }
}

/** Memory endpoints added in this release. */
export class MemoriesResource {
  readonly bindings: MemoryBindingsResource;

  constructor(private readonly http: MemoriesTransport) {
    this.bindings = new MemoryBindingsResource(http);
  }

  /** Copy a memory into the organization. */
  copyToOrg(slugOrId: string, body: Record<string, unknown> = {}): Promise<MemoryActionResponse> {
    return this.http.request({
      method: 'POST',
      path: `/v1/memories/${seg(slugOrId, 'slugOrId')}/copy-to-org`,
      body,
    });
  }
}
