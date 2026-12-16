import type { HttpClient } from "../http.js";
import type {
  ListModelsParams,
  ModelInfo,
  ModelSearchParams,
  ModelsPage,
  RequestOptions,
} from "../types.js";

// ---------------------------------------------------------------------------
// Model parameters (GET /v1/models/{model_id}/parameters)
// ---------------------------------------------------------------------------

/** Where a provider default value comes from. */
export type ModelParameterDefaultSource = "doc" | "admin" | "probe";

/**
 * The value a provider applies when a request omits the parameter.
 */
export interface ModelParameterProviderDefault {
  /** Provider the default applies to (e.g. "openai"). */
  provider?: string;
  /** The value the provider applies when the parameter is omitted. */
  value?: unknown;
  /** Where the value comes from: provider documentation, an admin entry, or a probe. */
  source?: ModelParameterDefaultSource | string;
  /** Page the value was read from, when known. */
  source_url?: string | null;
  [key: string]: unknown;
}

/** One parameter a model accepts. */
export interface ModelParameter {
  /** Parameter name as sent in the request body (e.g. "temperature"). */
  name?: string;
  /** Per-provider default values for this parameter. */
  provider_defaults?: ModelParameterProviderDefault[] | Record<string, ModelParameterProviderDefault>;
  [key: string]: unknown;
}

/** Response of `GET /v1/models/{model_id}/parameters`. */
export interface ModelParametersResponse {
  model_id?: string;
  parameters?: ModelParameter[];
  [key: string]: unknown;
}

/** Search params accepted by `models.search()`, including the `parameter` filter. */
export type ModelSearchParamsWithParameter = ModelSearchParams & {
  /** Only return models that accept this parameter (or each of these parameters). */
  parameter?: string | string[];
};

function encodeModelId(modelId: string): string {
  // Encode each path segment while preserving literal "/" in composite model IDs
  // (backend route is /v1/models/{model_id:path} so "/" is intentional)
  return modelId.split("/").map(encodeURIComponent).join("/");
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
   * Pass `parameter` to only return models that accept a given request
   * parameter.
   *
   * Auth: API key (`rsk_...`) or Supabase JWT
   *
   * @example
   * ```ts
   * const page = await client.models.search({ q: "gpt", limit: 10 });
   * console.log(page.total, page.brands);
   *
   * const withTemperature = await client.models.search({ parameter: "temperature" });
   * ```
   */
  async search(params: ModelSearchParamsWithParameter = {}, opts?: RequestOptions): Promise<ModelsPage> {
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
   * List the request parameters a model accepts, with each provider's
   * default value (`provider_defaults`) and where that value comes from.
   *
   * Auth: API key (`rsk_...`) or Supabase JWT
   *
   * @example
   * ```ts
   * const params = await client.models.parameters("openai/gpt-4o-mini");
   * for (const p of params.parameters ?? []) console.log(p.name, p.provider_defaults);
   * ```
   */
  async parameters(modelId: string, opts?: RequestOptions): Promise<ModelParametersResponse> {
    return this.http.get<ModelParametersResponse>(
      `/v1/models/${encodeModelId(modelId)}/parameters`,
      opts,
    );
  }
}
