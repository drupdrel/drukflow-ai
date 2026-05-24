import { API_BASE_URL } from "@/constants";
import type { ForecastInput, ForecastResult, UploadResult } from "@/types";

// ─── Generic fetch wrapper ────────────────────────────────────────────────────

interface ApiResponse<T> {
  data?: T;
  error?: string;
  status: number;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  timeoutMs = 10_000
): Promise<ApiResponse<T>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      ...options,
    });

    clearTimeout(timer);

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      const detail = Array.isArray(body?.detail)
        ? body.detail.map((e: { msg: string }) => e.msg).join(", ")
        : (body?.detail ?? "Request failed");
      return { status: res.status, error: detail };
    }

    const data: T = await res.json();
    return { status: res.status, data };
  } catch (err) {
    clearTimeout(timer);
    if (err instanceof Error && err.name === "AbortError") {
      return { status: 0, error: "Request timed out. Is the backend running?" };
    }
    const message =
      err instanceof Error ? err.message : "Network error — check backend connection.";
    return { status: 0, error: message };
  }
}

// ─── Health ───────────────────────────────────────────────────────────────────

export interface HealthResponse {
  status: string;
  timestamp: string;
  model: { loaded: boolean; type: string };
  version: string;
}

export async function healthCheck(): Promise<ApiResponse<HealthResponse>> {
  return request<HealthResponse>("/health", {}, 5_000);
}

// ─── Prediction ───────────────────────────────────────────────────────────────

export async function predict(
  input: ForecastInput
): Promise<ApiResponse<ForecastResult>> {
  return request<ForecastResult>("/predict", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// ─── Model info ───────────────────────────────────────────────────────────────

export interface ModelMetricsEntry {
  rmse: number;
  mae: number;
  r2: number;
  mape?: number;
  note?: string;
}

export interface ModelInfoResponse {
  status: string;
  model_type: string;
  metadata: {
    name: string;
    version: string;
    framework: string;
    n_train_samples: number | null;
    n_test_samples: number | null;
    n_features: number;
  };
  feature_names: string[];
  hyperparameters: {
    n_estimators: number;
    max_depth: number;
    min_samples_leaf: number;
    scaling: string;
  };
  metrics: {
    random_forest: ModelMetricsEntry;
    mlr: ModelMetricsEntry;
    lstm: ModelMetricsEntry;
  };
}

export async function fetchModelInfo(): Promise<ApiResponse<ModelInfoResponse>> {
  return request<ModelInfoResponse>("/model/info");
}

// ─── Analytics ────────────────────────────────────────────────────────────────

export interface MonthlyDataPoint {
  month: string;
  month_num: number;
  rainfall: number;
  riverflow: number;
  generation: number;
}

export interface SeasonalDataPoint {
  season: string;
  months: string;
  avg_rainfall: number;
  avg_riverflow: number;
  avg_generation: number;
  description: string;
}

export interface AnnualDataPoint {
  year: number;
  total_generation: number;
  avg_rainfall: number;
  avg_riverflow: number;
}

export interface AnalyticsSummaryResponse {
  monthly: MonthlyDataPoint[];
  seasonal: SeasonalDataPoint[];
  annual: AnnualDataPoint[];
  units: Record<string, string>;
}

export async function fetchAnalyticsSummary(): Promise<
  ApiResponse<AnalyticsSummaryResponse>
> {
  return request<AnalyticsSummaryResponse>("/analytics/summary");
}

export async function fetchMonthlyAnalytics(): Promise<
  ApiResponse<{ data: MonthlyDataPoint[] }>
> {
  return request<{ data: MonthlyDataPoint[] }>("/analytics/monthly");
}

export async function fetchSeasonalAnalytics(): Promise<
  ApiResponse<{ data: SeasonalDataPoint[] }>
> {
  return request<{ data: SeasonalDataPoint[] }>("/analytics/seasonal");
}

// ─── Upload ───────────────────────────────────────────────────────────────────

export async function uploadFile(
  file: File
): Promise<ApiResponse<UploadResult>> {
  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await fetch(`${API_BASE_URL}/upload`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return { status: res.status, error: body?.detail ?? "Upload failed" };
    }

    const data: UploadResult = await res.json();
    return { status: res.status, data };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Upload error — check backend connection.";
    return { status: 0, error: message };
  }
}
