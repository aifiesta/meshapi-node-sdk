import type { HttpClient } from "../http.js";

// ---------------------------------------------------------------------------
// MCP registry types (GET /v1/mcp-registry/approved)
// ---------------------------------------------------------------------------

/**
 * An MCP server or connector that the calling key's organization has approved.
 *
 * The entry carries the label to reference in a request and, when the
 * organization restricted it, the tools that may be called. No server URL is
 * returned.
 */
export interface McpApprovedServer {
  /** Label to use when naming this MCP server or connector in a request. */
  label: string;
  /**
   * Tools the key may call on this server. `null` or absent means the
   * approval carries no tool list.
   */
  tools?: string[] | null;
  [key: string]: unknown;
}

/** Response of `GET /v1/mcp-registry/approved`. */
export interface McpApprovedResponse {
  object?: string;
  /** Approved MCP servers and connectors for the calling key. */
  data: McpApprovedServer[];
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Resource
// ---------------------------------------------------------------------------

/**
 * Access to the organization's MCP registry.
 *
 * An organization decides which MCP servers and connectors its keys may name.
 * A request that names anything else is refused with a `403`
 * `mcp_server_not_approved` error.
 */
export class McpRegistryResource {
  constructor(private readonly http: HttpClient) {}

  /**
   * List the MCP servers and connectors the calling key may use.
   *
   * Calls `GET /v1/mcp-registry/approved`.
   *
   * @example
   * ```ts
   * const approved = await client.mcpRegistry.listApproved();
   * for (const server of approved.data) {
   *   console.log(server.label, server.tools ?? "all tools");
   * }
   * ```
   */
  async listApproved(): Promise<McpApprovedResponse> {
    return this.http.request<McpApprovedResponse>("GET", "/v1/mcp-registry/approved");
  }
}
