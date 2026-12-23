import type { HttpClient } from '../http.js';

// ---------------------------------------------------------------------------
// MCP registry (/v1/mcp-registry)
// ---------------------------------------------------------------------------

/**
 * One MCP server or connector that the calling key may name in a request.
 *
 * The registry never returns the server URL. It returns only the label to use
 * and, when the org approved a restricted tool list, the tools that may be called.
 */
export interface McpRegistryApprovedEntry {
  /** Label to use when naming this MCP server or connector in a request. */
  label: string;
  /** Tools the key may call on this server. `null` or absent means no tool list is set. */
  tools?: string[] | null;
  /** Additional fields returned by the gateway. */
  [key: string]: unknown;
}

/** Response of `GET /v1/mcp-registry/approved`. */
export interface McpRegistryApprovedResponse {
  /** Approved MCP servers and connectors for the calling key. */
  data?: McpRegistryApprovedEntry[];
  /** Additional fields returned by the gateway. */
  [key: string]: unknown;
}

/**
 * Read the MCP servers and connectors your organization has approved.
 *
 * A request that names an MCP server or connector outside this list is refused
 * with `403 mcp_server_not_approved`; the refused labels are in `details.labels`.
 */
export class McpRegistryResource {
  constructor(private readonly http: HttpClient) {}

  /**
   * List the MCP server labels and tools the calling key may use.
   *
   * Calls `GET /v1/mcp-registry/approved`. No server URLs are returned.
   *
   * @example
   * const approved = await client.mcpRegistry.listApproved();
   * for (const entry of approved.data ?? []) {
   *   console.log(entry.label, entry.tools);
   * }
   */
  async listApproved(): Promise<McpRegistryApprovedResponse> {
    return this.http.get<McpRegistryApprovedResponse>('/v1/mcp-registry/approved');
  }
}
