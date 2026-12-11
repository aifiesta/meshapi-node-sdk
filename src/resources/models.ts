import type { HttpClient } from "../http.js";
import type {
  ListModelsParams,
  ModelInfo,
  ModelSearchParams,
  ModelsPage,
  RequestOptions,
} from "../types.js";

// ── Model parameters (GET /v1/models/{model_id}/parameters) ──────────────────

/**
 * How widely a parameter is supported across the providers that serve a model.
 *
 * - `all`: every provider of the model supports it. These names equal the
 *   model's `supported_parameters`.
 * - `some`: some providers support it.
 * - `none`: no provider supports it.
 * - `unknown`: no provider of the model has a verdict for it. No provider is named.
 */
export type ModelParameterSupport = "all" | "some" | "none" | "unknown";

/** One parameter of a model's request surface. */
export interface ModelParameter {
  /** Parameter name, e.g. `temperature`. */
  name: string;
  /** Human-readable description of the parameter. */
  description?: string | null;
  /** JSON schema describing the accepted value. */
  schema?: Record<string, unknown> | null;
  /**
   * Maps an endpoint to the value assumed when the request omits the
   * parameter.
   */
  defaults?: Record<string, unknown>;
  /** How the parameter is spelled on each endpoint. */
  endpoints?: Record<string, unknown>;
  /** Support level across the model's providers. */
  support: ModelParameterSupport;
  /** Providers that support the parameter. Empty when `support` is `unknown`. */
  providers?: string[];
  [key: string]: unknown;
}

/** Response of `GET /v1/models/{model_id}/parameters`. */
export interface ModelParametersResponse {
  /** The model id the parameters belong to. */
  model_id?: string;
  /** `false` while parameter support data is not yet published. */
  published?: boolean;
  /** Every parameter of the model's surface. */
  parameters: ModelParameter[];
  [key: string]: unknown;
}

/**
 * Provider-scoped discount shown on a model listing's `pricing` object
 * (`pricing.provider_discount`). Present when the provider a request goes to
 * first gives the caller a deal above the published `discount_pct`, or when
 * none is published. Listed rates are not lowered by it.
 */
export interface ModelProviderDiscount {
  /** Provider slug, e.g. `bedrock`. */
  provider: string;
  /** Discount percentage as a decimal string, e.g. `"10.00"`. */
  discount_pct: string;
}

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
   * Auth: API key (`rsk_...`) or Supabase JWT
   *
   * @example
   * ```ts
   * const page = await client.models.search({ q: "gpt", limit: 10 });
   * console.log(page.total, page.brands);
   * ```
   */
  async search(params: ModelSearchParams = {}, opts?: RequestOptions): Promise<ModelsPage> {
    const qs = new URLSearchParams();
    if (params.q !== undefined) qs.set("q", params.q);
    if (params.free !== undefined) qs.set("free", String(params.free));
    if (params.discounted !== undefined) qs.set("discounted", String(params.discounted));
    for (const m of params.input_modality ?? []) qs.append("input_modality", m);
    for (const m of params.output_modality ?? []) qs.append("output_modality", m);
    for (const b of params.brand ?? []) qs.append("brand", b);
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
   * List every parameter of a model's request surface: description, value
   * schema, per-endpoint defaults and spellings, and which providers support it.
   *
   * `support` is `all`, `some`, `none`, or `unknown` when no provider of the
   * model has a verdict for the parameter. Parameters with `support: "all"`
   * match the model's `supported_parameters`.
   *
   * Auth: API key (`rsk_...`) or Supabase JWT
   *
   * @example
   * ```ts
   * const { parameters } = await client.models.getParameters("openai/gpt-4o");
   * const everywhere = parameters.filter((p) => p.support === "all");
   * ```
   */
  async getParameters(modelId: string, opts?: RequestOptions): Promise<ModelParametersResponse> {
    return this.http.get<ModelParametersResponse>(
      `/v1/models/${encodeModelId(modelId)}/parameters`,
      opts,
    );
  }
}
