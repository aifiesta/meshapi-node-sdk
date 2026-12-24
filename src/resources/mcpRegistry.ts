/**
 * MCP registry resource: `/v1/mcp-registry`.
 *
 * An organisation decides which MCP servers and connectors its keys may name.
 * A request that names anything else is refused with a `403`
 * `mcp_server_not_approved` error, with the refused labels in `details.labels`.
 *
 * Use {@link McpRegistryResource.approved} to read the labels and tools the
 * calling key may use before building a request with MCP tools.
 */

// ---------------------------------------------------------------------------
// Types: MCP registry
// ---------------------------------------------------------------------------

/** One MCP server or connector the calling key may name. Server URLs are never returned. */
export interface ApprovedMcpServer {
  /** Label to use when naming this server or connector in a request. */
  label: string;
  /**
   * Tools the key may call on this server. `null` or absent means the
   * approval carries no tool list.
   */
  tools?: string[] | null;
  /** Additional fields the API may return. */
  [key: string]: unknown;
}

/** Response of `GET /v1/mcp-registry/approved`. */
export interface ApprovedMcpServersResponse {
  /** Approved servers and connectors for the calling key. */
  data: ApprovedMcpServer[];
  /** Additional fields the API may return. */
  [key: string]: unknown;
}

/** Minimal request surface this resource needs from the SDK's HTTP client. */
export interface McpRegistryHttp {
  request<T>(method: string, path: string, options?: Record<string, unknown>): Promise<T>;
}

// ---------------------------------------------------------------------------
// Resource
// ---------------------------------------------------------------------------

export class McpRegistryResource {
  constructor(private readonly http: McpRegistryHttp) {}

  /**
   * List the MCP servers and connectors the calling key may use, with their tools.
   *
   * Calls `GET /v1/mcp-registry/approved`.
   *
   * @example
   * ```ts
   * const { data } = await client.mcpRegistry.approved();
   * for (const server of data) console.log(server.label, server.tools);
   * ```
   */
  async approved(): Promise<ApprovedMcpServersResponse> {
    return this.http.request<ApprovedMcpServersResponse>("GET", "/v1/mcp-registry/approved");
  }
}
