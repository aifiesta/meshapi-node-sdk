/**
 * End-user connections for connector toolkits.
 *
 * Endpoints:
 * - `GET /v1/connectors/{toolkit}/end-users/connections`
 * - `POST /v1/connectors/{toolkit}/end-users/connections`
 * - `DELETE /v1/connectors/{toolkit}/end-users/connections`
 */

// ---------------------------------------------------------------------------
// Transport
// ---------------------------------------------------------------------------

export type QueryValue = string | number | boolean | undefined;

/** A single request the resource asks the transport to send. */
export interface ResourceRequest {
  method: "GET" | "POST" | "DELETE";
  path: string;
  query?: Record<string, QueryValue>;
  body?: unknown;
}

/** The minimal transport the resource needs. `MeshAPI` supplies one backed by its `HttpClient`. */
export interface ResourceTransport {
  request<T>(req: ResourceRequest): Promise<T>;
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** Filters for listing or deleting end-user connections. */
export interface EndUserConnectionsParams {
  /** Your identifier for the end user. */
  end_user_id?: string;
  [key: string]: QueryValue;
}

/** Body for creating an end-user connection. */
export interface EndUserConnectionCreateParams {
  /** Your identifier for the end user. */
  end_user_id?: string;
  [key: string]: unknown;
}

/** An end-user connection as returned by the API. */
export interface EndUserConnection {
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Resource
// ---------------------------------------------------------------------------

function connectionsPath(toolkit: string): string {
  if (!toolkit) {
    throw new TypeError("toolkit is required");
  }
  return `/v1/connectors/${encodeURIComponent(toolkit)}/end-users/connections`;
}

export class ConnectorsResource {
  constructor(private readonly transport: ResourceTransport) {}

  /**
   * List the end-user connections for a toolkit.
   *
   * @example
   * const connections = await client.connectors.listEndUserConnections("github", { end_user_id: "user_123" });
   */
  listEndUserConnections<T = EndUserConnection[] | Record<string, unknown>>(
    toolkit: string,
    params?: EndUserConnectionsParams,
  ): Promise<T> {
    return this.transport.request<T>({ method: "GET", path: connectionsPath(toolkit), query: params });
  }

  /**
   * Create an end-user connection for a toolkit.
   *
   * @example
   * const connection = await client.connectors.createEndUserConnection("github", { end_user_id: "user_123" });
   */
  createEndUserConnection<T = EndUserConnection>(
    toolkit: string,
    body: EndUserConnectionCreateParams,
  ): Promise<T> {
    return this.transport.request<T>({ method: "POST", path: connectionsPath(toolkit), body });
  }

  /**
   * Delete end-user connections for a toolkit.
   *
   * @example
   * await client.connectors.deleteEndUserConnections("github", { end_user_id: "user_123" });
   */
  deleteEndUserConnections<T = Record<string, unknown>>(
    toolkit: string,
    params?: EndUserConnectionsParams,
  ): Promise<T> {
    return this.transport.request<T>({ method: "DELETE", path: connectionsPath(toolkit), query: params });
  }
}
