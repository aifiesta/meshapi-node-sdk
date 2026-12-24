import type { HttpClient } from "../http";

// ---------------------------------------------------------------------------
// MCP registry types
// ---------------------------------------------------------------------------

/**
 * One MCP server or connector the calling key is allowed to name.
 *
 * The approved list never includes a server URL. It only carries the label
 * to use in a request and, when the org set one, the tools allowed on it.
 */
export interface McpApprovedServer {
  /** Label to use when naming this server or connector in a request. */
  label: string;
  /** Tools the key may use on this server. Absent or null means no tool list was set. */
  tools?: string[] | null;
  [key: string]: unknown;
}

/** Response of `GET /v1/mcp-registry/approved`. */
export interface McpApprovedListResponse {
  data?: McpApprovedServer[];
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Resource
// ---------------------------------------------------------------------------

/**
 * Access to the org's MCP registry.
 *
 * An org decides which MCP servers and connectors its keys may name. A
 * request that names anything else is refused with a `403`
 * `mcp_server_not_approved` error.
 */
export class McpRegistryResource {
  constructor(private readonly http: HttpClient) {}

  /**
   * List the MCP servers and connectors the calling key may use.
   *
   * Calls `GET /v1/mcp-registry/approved`. Each entry has its label and, if
   * set, the allowed tools. No server URL is returned.
   *
   * @example
   * ```ts
   * const approved = await client.mcpRegistry.listApproved();
   * for (const server of approved.data ?? []) {
   *   console.log(server.label, server.tools);
   * }
   * ```
   */
  async listApproved(): Promise<McpApprovedListResponse> {
    return this.http.get<McpApprovedListResponse>("/v1/mcp-registry/approved");
  }
}
