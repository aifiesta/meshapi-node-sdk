import type { HttpClient } from "../http.js";

// ---------------------------------------------------------------------------
// MCP registry: approved servers for the calling key
// ---------------------------------------------------------------------------

/**
 * An MCP server or connector that the calling key may name in a request.
 *
 * The listing gives labels and allowed tools only. It never includes a
 * server URL.
 */
export interface McpApprovedServer {
  /** Label to use when naming this server or connector in a request. */
  label: string;
  /**
   * Tools the key may call on this server. `null` or absent means the
   * approval does not restrict tools.
   */
  tools?: string[] | null;
  [key: string]: unknown;
}

/** Response of `GET /v1/mcp-registry/approved`. */
export interface McpApprovedList {
  data?: McpApprovedServer[];
  [key: string]: unknown;
}

/**
 * Access to the organization's MCP registry.
 *
 * A request that names an MCP server or connector the organization has not
 * approved is refused with `403` and the error code `mcp_server_not_approved`.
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
  async listApproved(): Promise<McpApprovedList> {
    return this.http.get<McpApprovedList>("/v1/mcp-registry/approved");
  }
}
