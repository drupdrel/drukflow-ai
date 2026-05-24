import { SEASONS, MONTHS } from "@/constants";

export function formatGWh(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)} GWh`;
}

export function formatMM(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)} mm`;
}

export function formatCumecs(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)} m³/s`;
}

export function getMonthName(month: number): string {
  return MONTHS.find((m) => m.value === month)?.label ?? "Unknown";
}

export function getSeason(month: number): string {
  if (SEASONS.SPRING.includes(month)) return "Spring";
  if (SEASONS.SUMMER.includes(month)) return "Summer";
  if (SEASONS.AUTUMN.includes(month)) return "Autumn";
  return "Winter";
}

export function getConfidenceLabel(confidence: number): {
  label: string;
  color: string;
} {
  if (confidence >= 0.85) return { label: "High", color: "text-emerald-400" };
  if (confidence >= 0.65) return { label: "Medium", color: "text-yellow-400" };
  return { label: "Low", color: "text-red-400" };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function generateMockTimeSeries(
  months: number,
  base: number,
  variance: number
): { date: string; value: number }[] {
  const now = new Date();
  return Array.from({ length: months }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1);
    return {
      date: d.toISOString().slice(0, 7),
      value: parseFloat((base + (Math.random() - 0.5) * variance).toFixed(2)),
    };
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(" ");
}
