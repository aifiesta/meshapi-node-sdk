import type { HttpClient } from '../http.js';

// ---------------------------------------------------------------------------
// MCP registry types
// ---------------------------------------------------------------------------

/**
 * An MCP server or connector that the calling key's organization has approved.
 *
 * The response carries no server URL. It only names what the key may use.
 */
export interface ApprovedMcpServer {
  /** Label to use when naming this server or connector in a request. */
  label: string;
  /**
   * Tools the key may call on this server. `null` or absent means the
   * approval does not restrict tools.
   */
  tools?: string[] | null;
  [key: string]: unknown;
}

/** Response from `GET /v1/mcp-registry/approved`. */
export interface ApprovedMcpServersResponse {
  /** Approved servers and connectors for the calling key. */
  data?: ApprovedMcpServer[];
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Resource
// ---------------------------------------------------------------------------

/**
 * Access to the organization's MCP registry.
 *
 * Requests that name an MCP server or connector the organization has not
 * approved are refused with a `403` and the error code `mcp_server_not_approved`.
 */
export class McpRegistryResource {
  constructor(private readonly http: HttpClient) {}

  /**
   * List the MCP server labels and tools the calling key may use.
   *
   * Calls `GET /v1/mcp-registry/approved`.
   *
   * @example
   * ```ts
   * const approved = await client.mcpRegistry.listApproved();
   * for (const server of approved.data ?? []) {
   *   console.log(server.label, server.tools);
   * }
   * ```
   */
  async listApproved(): Promise<ApprovedMcpServersResponse> {
    return this.http.get<ApprovedMcpServersResponse>('/v1/mcp-registry/approved');
  }
}
