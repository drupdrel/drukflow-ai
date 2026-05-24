export const APP_NAME = "DrukFlow AI";
export const APP_TAGLINE = "AI-Powered Hydropower Forecasting for Bhutan";
export const APP_VERSION = "1.0.0";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const MONTHS = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

export const SEASONS = {
  SPRING: [3, 4, 5],
  SUMMER: [6, 7, 8],
  AUTUMN: [9, 10, 11],
  WINTER: [12, 1, 2],
};

export const BHUTAN_RIVERS = [
  "Wang Chhu",
  "Puna Tsang Chhu",
  "Mangde Chhu",
  "Kuri Chhu",
  "Drangme Chhu",
];

export const MODEL_NAMES = {
  RANDOM_FOREST: "Random Forest",
  MLR: "Multiple Linear Regression",
  LSTM: "LSTM Neural Network",
} as const;

export const NAV_ITEMS = [
  { label: "Dashboard", href: "/", icon: "LayoutDashboard" },
  { label: "Forecast", href: "/forecast", icon: "Zap" },
  { label: "Analytics", href: "/analytics", icon: "BarChart2" },
  { label: "Model Performance", href: "/model-performance", icon: "Brain" },
  { label: "Data Upload", href: "/upload", icon: "Upload" },
  { label: "About", href: "/about", icon: "Info" },
];

export const CHART_COLORS = {
  rainfall: "#06b6d4",    // cyan-500
  riverflow: "#3b82f6",   // blue-500
  generation: "#10b981",  // emerald-500
  prediction: "#8b5cf6",  // violet-500
  baseline: "#6b7280",    // gray-500
};

export const ACCEPTED_FILE_TYPES = [".csv", ".xlsx", ".xls"];
export const MAX_FILE_SIZE_MB = 10;

export const FORECAST_DEFAULTS = {
  Rainfall_Chapcha_mm: 120,
  Rainfall_Chukha_mm: 95,
  Riverflow_cumecs: 540,
  Generation_lag1: 118,
};
