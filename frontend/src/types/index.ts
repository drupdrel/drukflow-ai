// ─── Forecast ────────────────────────────────────────────────────────────────

export interface ForecastInput {
  Rainfall_Chapcha_mm: number;   // mm
  Rainfall_Chukha_mm: number;    // mm
  Riverflow_cumecs: number;      // m³/s
  Generation_lag1: number;       // previous generation (GWh)
}

export interface ForecastResult {
  prediction: number;      // GWh
  confidence?: number;     // 0–1 (optional from backend)
  model_used?: string;     // "random_forest" | "heuristic"
  timestamp?: string;
}

export interface ForecastHistory {
  id: string;
  input: ForecastInput;
  result: ForecastResult;
  createdAt: string;
}

// ─── Analytics ───────────────────────────────────────────────────────────────

export interface TimeSeriesPoint {
  date: string;
  value: number;
  label?: string;
}

export interface MonthlyStats {
  month: string;
  rainfall: number;
  riverflow: number;
  generation: number;
}

export interface SeasonalStats {
  season: string;
  avgRainfall: number;
  avgRiverflow: number;
  avgGeneration: number;
}

// ─── Model Performance ───────────────────────────────────────────────────────

export interface ModelMetrics {
  name: string;
  rmse: number;
  mae: number;
  r2: number;
  mape?: number;
}

export interface ModelComparison {
  randomForest: ModelMetrics;
  mlr: ModelMetrics;
  lstm: ModelMetrics;
}

// ─── Upload ───────────────────────────────────────────────────────────────────

export interface UploadResult {
  success: boolean;
  rowCount?: number;
  columns?: string[];
  preview?: Record<string, unknown>[];
  error?: string;
  fileName?: string;
}

export interface ValidationError {
  row: number;
  column: string;
  message: string;
}

// ─── Dashboard ───────────────────────────────────────────────────────────────

export interface DashboardStats {
  totalForecasts: number;
  avgGeneration: number;
  avgRainfall: number;
  avgRiverflow: number;
  lastUpdated: string;
}

// ─── Navigation ──────────────────────────────────────────────────────────────

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  badge?: string;
}

// ─── API ─────────────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  status: number;
}
