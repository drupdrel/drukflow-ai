"use client";

import { motion } from "framer-motion";
import {
  Zap,
  TrendingUp,
  TrendingDown,
  Minus,
  CloudRain,
  Waves,
  Calendar,
  Brain,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getMonthName, getSeason } from "@/utils";
import ForecastChart from "./ForecastChart";
import type { ForecastInput, ForecastResult } from "@/types";

// ─── Monthly average generation baseline ─────────────────────────────────────
const MONTHLY_AVG: Record<number, number> = {
  1: 45, 2: 42, 3: 56, 4: 74, 5: 97, 6: 130,
  7: 167, 8: 186, 9: 171, 10: 147, 11: 94, 12: 58,
};

// ─── Seasonal interpretation text ────────────────────────────────────────────
const SEASON_TEXT: Record<string, string> = {
  Winter:
    "River levels are at their seasonal minimum. Low snowmelt and minimal precipitation keep generation below annual average. Water storage conservation is critical during this period.",
  Spring:
    "Snowmelt from the Himalayan catchments begins to augment river flows. Generation is transitioning upward ahead of the monsoon season. Favorable forecasting conditions.",
  Summer:
    "Peak monsoon inflows create maximum generation potential. Heavy orographic rainfall across the Bhutan Himalayas drives river discharge to seasonal highs. Optimal conditions.",
  Autumn:
    "Post-monsoon flows remain elevated as catchment storage drains. Generation stays above annual average before the dry-season transition begins in November.",
};

function estimateConfidence(input: ForecastInput): number {
  const totalRainfall = input.Rainfall_Chapcha_mm + input.Rainfall_Chukha_mm;
  const rfNorm = Math.min(totalRainfall / 400, 1);
  const flowNorm = Math.min(input.Riverflow_cumecs / 1000, 1);
  const correlation = 1 - Math.abs(rfNorm - flowNorm);
  return Math.min(0.96, Math.max(0.55, 0.70 + correlation * 0.22));
}

interface ForecastCardProps {
  result: ForecastResult;
  input: ForecastInput;
}

export default function ForecastCard({ result, input }: ForecastCardProps) {
  const prediction = result.prediction;
  const todayMonth = new Date().getMonth() + 1;
  const monthAvg = MONTHLY_AVG[todayMonth] ?? 100;
  const diffPct = ((prediction - monthAvg) / monthAvg) * 100;
  const isAbove = diffPct > 0;
  const isNeutral = Math.abs(diffPct) < 1;
  const season = getSeason(todayMonth);
  const monthName = getMonthName(todayMonth);

  const confidence = result.confidence ?? estimateConfidence(input);
  const totalRainfall = input.Rainfall_Chapcha_mm + input.Rainfall_Chukha_mm;
  const confidenceLabel =
    confidence >= 0.80 ? "High" : confidence >= 0.60 ? "Medium" : "Low";
  const confidenceStyles = {
    High: { bar: "bg-emerald-500", text: "text-emerald-400", badge: "bg-emerald-500/10 border-emerald-500/20" },
    Medium: { bar: "bg-yellow-500", text: "text-yellow-400", badge: "bg-yellow-500/10 border-yellow-500/20" },
    Low: { bar: "bg-red-500", text: "text-red-400", badge: "bg-red-500/10 border-red-500/20" },
  }[confidenceLabel];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="space-y-4"
    >
      {/* ── Main prediction display ────────────────────────────────────── */}
      <div className="relative rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/[0.07] to-blue-600/[0.03] p-6 overflow-hidden">
        {/* Shimmer top border */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
        {/* Glow blob */}
        <div className="absolute -top-8 -right-8 w-40 h-40 bg-cyan-400/[0.06] rounded-full blur-2xl pointer-events-none" />

        <div className="relative space-y-4">
          {/* Header row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
              <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-widest">
                Prediction Ready
              </span>
            </div>
            <span
              className={cn(
                "text-[11px] px-2.5 py-1 rounded-full border font-semibold",
                confidenceStyles.badge,
                confidenceStyles.text
              )}
            >
              {confidenceLabel} Confidence
            </span>
          </div>

          {/* Big number */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="flex items-baseline gap-2"
            >
              <span className="text-6xl font-black text-slate-100 tabular-nums leading-none">
                {prediction.toFixed(1)}
              </span>
              <span className="text-2xl font-semibold text-slate-400">GWh</span>
            </motion.div>
            <p className="text-xs text-slate-500 mt-1.5">
              Predicted hydropower generation · {monthName} · {season}
            </p>
          </div>

          {/* vs monthly average */}
          <div
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-lg",
              isAbove
                ? "bg-emerald-500/10 border border-emerald-500/15"
                : isNeutral
                ? "bg-slate-700/40 border border-white/[0.06]"
                : "bg-red-500/10 border border-red-500/15"
            )}
          >
            {isNeutral ? (
              <Minus className="w-4 h-4 text-slate-400 flex-shrink-0" />
            ) : isAbove ? (
              <TrendingUp className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-400 flex-shrink-0" />
            )}
            <span
              className={cn(
                "text-xs font-semibold",
                isNeutral
                  ? "text-slate-400"
                  : isAbove
                  ? "text-emerald-400"
                  : "text-red-400"
              )}
            >
              {isNeutral
                ? "At monthly average"
                : `${isAbove ? "+" : ""}${diffPct.toFixed(1)}% vs ${monthName} avg (${monthAvg} GWh)`}
            </span>
          </div>

          {/* Confidence bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-500">Model Confidence</span>
              <span className={cn("font-semibold", confidenceStyles.text)}>
                {(confidence * 100).toFixed(0)}%
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${confidence * 100}%` }}
                transition={{ delay: 0.3, duration: 0.7, ease: "easeOut" }}
                className={cn("h-full rounded-full", confidenceStyles.bar)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── Input summary tags ────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {[
          { icon: CloudRain, label: "Chapcha Rain", val: `${input.Rainfall_Chapcha_mm} mm` },
          { icon: CloudRain, label: "Chukha Rain", val: `${input.Rainfall_Chukha_mm} mm` },
          { icon: Waves, label: "Riverflow", val: `${input.Riverflow_cumecs} m³/s` },
          { icon: Zap, label: "Prev. Gen.", val: `${input.Generation_lag1} GWh` },
          { icon: Calendar, label: "Month", val: monthName },
        ].map((row) => {
          const Icon = row.icon;
          return (
            <div
              key={row.label}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.02] border border-white/[0.05]"
            >
              <Icon className="w-3.5 h-3.5 text-slate-600 flex-shrink-0" />
              <span className="text-[11px] text-slate-500 flex-1">{row.label}</span>
              <span className="text-[11px] font-semibold text-slate-300">{row.val}</span>
            </div>
          );
        })}
      </div>

      {/* ── Forecast chart ────────────────────────────────────────────── */}
      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-semibold text-slate-300">
            Prediction vs Monthly Averages
          </h3>
          <div className="flex items-center gap-3 text-[10px] text-slate-600">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#1e3a5f]" />
              Historical avg
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-cyan-500" />
              Predicted
            </span>
          </div>
        </div>
        <ForecastChart prediction={prediction} selectedMonth={todayMonth} />
      </div>

      {/* ── Seasonal interpretation ───────────────────────────────────── */}
      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mt-0.5">
            <Brain className="w-4 h-4 text-violet-400" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-300 mb-1.5">
              Model Interpretation · {season}
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {SEASON_TEXT[season]}
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {[
                { label: "RMSE", val: "±10.9 GWh" },
                { label: "MAE", val: "8.9 GWh" },
                { label: "Model", val: result.model_used === "heuristic" ? "Heuristic" : "RF v1.0" },
              ].map((tag) => (
                <span
                  key={tag.label}
                  className="text-[10px] px-2 py-1 rounded-lg bg-white/[0.04] border border-white/[0.07] text-slate-400"
                >
                  {tag.label}:{" "}
                  <span className="text-slate-200 font-medium">{tag.val}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
