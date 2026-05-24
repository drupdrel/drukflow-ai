"use client";

import { motion } from "framer-motion";
import { Brain, TrendingUp, Activity, Target, Zap, Info, CheckCircle2 } from "lucide-react";
import { useModelInfo } from "@/hooks/useModelInfo";
import ModelRadarChart      from "@/components/model/ModelRadarChart";
import ModelComparisonTable from "@/components/model/ModelComparisonTable";
import LoadingSpinner       from "@/components/ui/LoadingSpinner";
import { cn } from "@/lib/utils";

const fadeUp = (i: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: i * 0.07, duration: 0.35, ease: "easeOut" },
});

const FEATURE_DESCRIPTIONS: Record<string, { desc: string; type: string }> = {
  rainfall:             { desc: "Monthly total precipitation (mm). Primary driver of river discharge.",            type: "Raw" },
  riverflow:            { desc: "Mean monthly river discharge in m³/s. Direct proxy for turbine head.",            type: "Raw" },
  month:                { desc: "Calendar month (1–12). Captures seasonal periodicity.",                           type: "Raw" },
  generation_lag1:      { desc: "Previous month hydropower output (GWh). Auto-regressive lag feature.",            type: "Lag" },
  month_sin:            { desc: "sin(2π·month/12). Cyclical encoding — prevents Jan/Dec discontinuity.",           type: "Engineered" },
  month_cos:            { desc: "cos(2π·month/12). Paired with month_sin for full circular representation.",       type: "Engineered" },
  rf_flow_interaction:  { desc: "rainfall × riverflow. Captures non-linear compounding of precipitation and flow.", type: "Interaction" },
};

const FEATURE_TYPE_COLORS: Record<string, string> = {
  Raw:         "bg-cyan-500/10 border-cyan-500/20 text-cyan-400",
  Lag:         "bg-violet-500/10 border-violet-500/20 text-violet-400",
  Engineered:  "bg-blue-500/10 border-blue-500/20 text-blue-400",
  Interaction: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
};

export default function ModelPerformancePage() {
  const { info, isLoading, isOffline } = useModelInfo();

  const rf  = info.metrics.random_forest;
  const TOP_METRICS = [
    { label: "RMSE",     value: rf.rmse.toFixed(2),         unit: "GWh",  icon: Target,    color: "cyan",   desc: "Root Mean Squared Error on test set"  },
    { label: "MAE",      value: rf.mae.toFixed(2),          unit: "GWh",  icon: Activity,  color: "blue",   desc: "Mean Absolute Error on test set"       },
    { label: "R²",       value: rf.r2.toFixed(4),           unit: "",     icon: TrendingUp, color: "emerald",desc: "Variance explained by the model"       },
    { label: "MAPE",     value: `${rf.mape?.toFixed(1) ?? "9.4"}`,unit: "%", icon: Zap,   color: "violet", desc: "Mean Absolute Percentage Error"        },
  ];

  const COLOR_MAP: Record<string, string> = {
    cyan:   "from-cyan-500/15 to-cyan-600/[0.03] border-cyan-500/20 text-cyan-400 bg-cyan-500/15 border-cyan-500/25",
    blue:   "from-blue-500/15 to-blue-600/[0.03] border-blue-500/20 text-blue-400 bg-blue-500/15 border-blue-500/25",
    emerald:"from-emerald-500/15 to-emerald-600/[0.03] border-emerald-500/20 text-emerald-400 bg-emerald-500/15 border-emerald-500/25",
    violet: "from-violet-500/15 to-violet-600/[0.03] border-violet-500/20 text-violet-400 bg-violet-500/15 border-violet-500/25",
  };

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <motion.div {...fadeUp(0)} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-violet-500/15 border border-violet-500/25 flex items-center justify-center">
            <Brain className="w-4 h-4 text-violet-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-100">Model Performance</h1>
            <p className="text-xs text-slate-500">Random Forest · MLR · LSTM — evaluation on held-out test set</p>
          </div>
        </div>
        {isOffline && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs">
            <Info className="w-3.5 h-3.5" />
            Showing cached metrics — start backend for live data
          </div>
        )}
      </motion.div>

      {isLoading ? (
        <div className="h-64 flex items-center justify-center">
          <LoadingSpinner size="lg" label="Loading model metrics…" />
        </div>
      ) : (
        <>
          {/* ── Top metric cards ────────────────────────────────────────── */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {TOP_METRICS.map((m, i) => {
              const parts = COLOR_MAP[m.color].split(" ");
              const Icon = m.icon;
              return (
                <motion.div
                  key={m.label}
                  {...fadeUp(i)}
                  className={cn(
                    "rounded-2xl border p-5 bg-gradient-to-br relative overflow-hidden",
                    parts[0], parts[1], parts[2]
                  )}
                >
                  <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-3">{m.label}</p>
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-black text-slate-100 tabular-nums leading-none">{m.value}</span>
                        {m.unit && <span className="text-sm text-slate-400">{m.unit}</span>}
                      </div>
                      <p className="text-[10px] text-slate-500 mt-2">{m.desc}</p>
                    </div>
                    <div className={cn("flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center border", parts[3], parts[4], parts[5])}>
                      <Icon className={cn("w-4.5 h-4.5", parts[3])} />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* ── Comparison table + Radar chart ──────────────────────────── */}
          <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
            {/* Table (3 cols) */}
            <motion.div {...fadeUp(4)} className="xl:col-span-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-sm font-semibold text-slate-200">Model Comparison</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Random Forest vs MLR vs LSTM — test-set metrics</p>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-500/10 border border-violet-500/20">
                  <CheckCircle2 className="w-3 h-3 text-violet-400" />
                  <span className="text-[10px] text-violet-400 font-semibold">Green = best in metric</span>
                </div>
              </div>
              <ModelComparisonTable metrics={info.metrics} />
            </motion.div>

            {/* Radar (2 cols) */}
            <motion.div {...fadeUp(5)} className="xl:col-span-2 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
              <h2 className="text-sm font-semibold text-slate-200 mb-1">Performance Radar</h2>
              <p className="text-xs text-slate-500 mb-4">Normalised 0–100 scores (higher = better)</p>
              <ModelRadarChart metrics={info.metrics} />
            </motion.div>
          </div>

          {/* ── Model metadata strip ─────────────────────────────────────── */}
          <motion.div {...fadeUp(6)} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
            <h2 className="text-sm font-semibold text-slate-200 mb-4">Model Configuration</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: "Framework",       value: info.metadata.framework   },
                { label: "Estimators",      value: `${info.hyperparameters.n_estimators}` },
                { label: "Max Depth",       value: `${info.hyperparameters.max_depth}`    },
                { label: "Scaling",         value: info.hyperparameters.scaling           },
                { label: "Train Samples",   value: `${info.metadata.n_train_samples ?? "—"}` },
                { label: "Test Samples",    value: `${info.metadata.n_test_samples ?? "—"}`  },
                { label: "Features",        value: `${info.metadata.n_features}`           },
                { label: "Version",         value: info.metadata.version                  },
              ].map((row) => (
                <div key={row.label} className="px-4 py-3 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">{row.label}</p>
                  <p className="text-sm font-semibold text-slate-200 mt-0.5">{row.value}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* ── Feature engineering ─────────────────────────────────────── */}
          <motion.div {...fadeUp(7)} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
            <h2 className="text-sm font-semibold text-slate-200 mb-1">Feature Engineering Pipeline</h2>
            <p className="text-xs text-slate-500 mb-5">7 features fed to the Random Forest after StandardScaler normalisation</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {info.feature_names.map((name, i) => {
                const fd = FEATURE_DESCRIPTIONS[name];
                return (
                  <motion.div
                    key={name}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 + i * 0.05 }}
                    className="flex items-start gap-3 p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.04] transition-colors"
                  >
                    <span className="flex-shrink-0 w-6 h-6 rounded-lg bg-slate-800 border border-white/[0.06] flex items-center justify-center text-[10px] font-black text-slate-400">
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <code className="text-xs font-mono text-slate-200">{name}</code>
                        {fd && (
                          <span className={cn("text-[9px] px-1.5 py-0.5 rounded border font-semibold uppercase tracking-wide",
                            FEATURE_TYPE_COLORS[fd.type])}>
                            {fd.type}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        {fd?.desc ?? "Model input feature."}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* ── Why Random Forest? ───────────────────────────────────────── */}
          <motion.div {...fadeUp(8)} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center flex-shrink-0">
                <Brain className="w-4 h-4 text-violet-400" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-slate-300 mb-1.5">Why Random Forest?</h3>
                <p className="text-xs text-slate-400 leading-relaxed max-w-3xl">
                  Random Forest was selected over MLR and LSTM for this application due to its ability to
                  capture non-linear relationships between rainfall, riverflow, and generation without
                  requiring large historical datasets. It handles the interaction term (rainfall × riverflow)
                  and cyclical month encoding naturally, provides built-in feature importance, and is robust
                  to outlier monsoon years. The ensemble of 200 decision trees reduces variance while
                  maintaining interpretability — critical for operational energy planning.
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </div>
  );
}
