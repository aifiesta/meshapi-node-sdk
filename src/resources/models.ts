import type { HttpClient } from "../http.js";
import type {
  ListModelsParams,
  ModelInfo,
  ModelSearchParams,
  ModelsPage,
  RequestOptions,
} from "../types.js";

/**
 * Extra filters accepted by `GET /v1/models/search` on top of
 * `ModelSearchParams`.
 */
export interface ModelSearchFilterParams extends ModelSearchParams {
  /**
   * Only return models that accept the given request parameter(s),
   * e.g. `"tools"` or `["tools", "response_format"]`.
   * Each value is sent as a repeated `?parameter=` query entry.
   */
  parameter?: string | string[];
}

/**
 * Response of `GET /v1/models/{model_id}/parameters`.
 *
 * Describes the request parameters the model accepts. The exact field set
 * is defined by the API; unknown fields are preserved as-is.
 */
export interface ModelParameters {
  [key: string]: unknown;
}

export class ModelsResource {
  constructor(private readonly http: HttpClient) {}

  /**
   * List all available models.
   *
   * @param params - Optional filter: `{ free: true }` for free models only,
   *   `{ free: false }` for paid only, omit for all.
   *
   * Auth: API key (`rsk_...`) or Supabase JWT
   *
   * @example
   * ```ts
   * const models = await client.models.list();
   * const freeOnly = await client.models.list({ free: true });
   * ```
   */
  async list(params?: ListModelsParams, opts?: RequestOptions): Promise<ModelInfo[]> {
    const query = new URLSearchParams();
    if (params?.free !== undefined) query.set("free", String(params.free));
    if (params?.type !== undefined) query.set("type", params.type);
    if (params?.provider !== undefined) query.set("provider", params.provider);
    const qs = query.toString();
    return this.http.get<ModelInfo[]>(qs ? `/v1/models?${qs}` : "/v1/models", opts);
  }

  /**
   * List only free-tier models (zero prompt + completion cost).
   *
   * Convenience wrapper over `list({ free: true })`. The backend's
   * `/v1/models/free` shortcut was removed in favour of the `?free=` query
   * parameter; this method name stays so callers don't have to change.
   *
   * Auth: API key (`rsk_...`) or Supabase JWT
   *
   * @example
   * ```ts
   * const freeModels = await client.models.free();
   * ```
   */
  async free(opts?: RequestOptions): Promise<ModelInfo[]> {
    return this.list({ free: true }, opts);
  }

  /**
   * List only paid models.
   *
   * Convenience wrapper over `list({ free: false })` — see `free()`.
   *
   * Auth: API key (`rsk_...`) or Supabase JWT
   *
   * @example
   * ```ts
   * const paidModels = await client.models.paid();
   * ```
   */
  async paid(opts?: RequestOptions): Promise<ModelInfo[]> {
    return this.list({ free: false }, opts);
  }

  /**
   * Paginated, filterable model catalog search (DB-only, no model cost).
   *
   * Pass `parameter` to keep only models that accept the given request
   * parameter(s).
   *
   * Auth: API key (`rsk_...`) or Supabase JWT
   *
   * @example
   * ```ts
   * const page = await client.models.search({ q: "gpt", limit: 10 });
   * console.log(page.total, page.brands);
   *
   * const withTools = await client.models.search({ parameter: "tools" });
   * ```
   */
  async search(params: ModelSearchFilterParams = {}, opts?: RequestOptions): Promise<ModelsPage> {
    const qs = new URLSearchParams();
    if (params.q !== undefined) qs.set("q", params.q);
    if (params.free !== undefined) qs.set("free", String(params.free));
    if (params.discounted !== undefined) qs.set("discounted", String(params.discounted));
    for (const m of params.input_modality ?? []) qs.append("input_modality", m);
    for (const m of params.output_modality ?? []) qs.append("output_modality", m);
    for (const b of params.brand ?? []) qs.append("brand", b);
    if (params.parameter !== undefined) {
      const values = Array.isArray(params.parameter) ? params.parameter : [params.parameter];
      for (const p of values) qs.append("parameter", p);
    }
    if (params.sort !== undefined) qs.set("sort", params.sort);
    if (params.order !== undefined) qs.set("order", params.order);
    if (params.limit !== undefined) qs.set("limit", String(params.limit));
    if (params.offset !== undefined) qs.set("offset", String(params.offset));
    const query = qs.toString();
    return this.http.get<ModelsPage>(`/v1/models/search${query ? `?${query}` : ""}`, opts);
  }

  /**
   * Fetch a single model's detail by id (e.g. "openai/gpt-4o").
   *
   * Auth: API key (`rsk_...`) or Supabase JWT
   *
   * @example
   * ```ts
   * const model = await client.models.get("openai/gpt-4o");
   * ```
   */
  async get(modelId: string, opts?: RequestOptions): Promise<ModelInfo> {
    return this.http.get<ModelInfo>(`/v1/models/${encodeModelId(modelId)}`, opts);
  }

  /**
   * List the request parameters a model accepts.
   *
   * Calls `GET /v1/models/{model_id}/parameters`.
   *
   * Auth: API key (`rsk_...`) or Supabase JWT
   *
   * @example
   * ```ts
   * const params = await client.models.parameters("openai/gpt-4o-mini");
   * ```
   */
  async parameters(modelId: string, opts?: RequestOptions): Promise<ModelParameters> {
    return this.http.get<ModelParameters>(`/v1/models/${encodeModelId(modelId)}/parameters`, opts);
  }
}

/**
 * Encode each path segment while preserving literal "/" in composite model IDs
 * (backend route is /v1/models/{model_id:path} so "/" is intentional).
 */
function encodeModelId(modelId: string): string {
  return modelId.split("/").map(encodeURIComponent).join("/");
}
