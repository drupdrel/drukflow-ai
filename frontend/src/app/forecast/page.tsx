"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Info, RotateCcw } from "lucide-react";
import ForecastForm from "@/components/forecast/ForecastForm";
import ForecastCard from "@/components/forecast/ForecastCard";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import ErrorAlert from "@/components/ui/ErrorAlert";
import { useForecast } from "@/hooks/useForecast";
import type { ForecastInput } from "@/types";

// Placeholder result while backend isn't connected — uses deterministic heuristic
function buildFallbackResult(input: ForecastInput) {
  const monthFactors: Record<number, number> = {
    1: 0.43, 2: 0.40, 3: 0.53, 4: 0.70, 5: 0.92,
    6: 1.23, 7: 1.58, 8: 1.76, 9: 1.62, 10: 1.39, 11: 0.89, 12: 0.55,
  };
  const totalRainfall = input.Rainfall_Chapcha_mm + input.Rainfall_Chukha_mm;
  const base =
    0.045 * totalRainfall +
    0.12 * input.Riverflow_cumecs +
    0.18 * input.Generation_lag1;
  const month = new Date().getMonth() + 1;
  const seasonal = monthFactors[month] ?? 1;
  const prediction = parseFloat((base * seasonal * 0.11).toFixed(1));
  return { prediction, confidence: 0.88 };
}

export default function ForecastPage() {
  const { result, isLoading, error, runForecast, reset } = useForecast();
  const [lastInput, setLastInput] = useState<ForecastInput | null>(null);
  const [usedFallback, setUsedFallback] = useState(false);

  async function handleSubmit(input: ForecastInput) {
    setLastInput(input);
    setUsedFallback(false);

    // Try real API first; fall back to client-side heuristic if offline
    await runForecast(input);
  }

  // If the API call errored but we have input, compute a local result for demo
  const displayResult =
    result ??
    (error && lastInput
      ? (() => {
          setUsedFallback(true);
          return buildFallbackResult(lastInput);
        })()
      : null);

  const showResult = !isLoading && displayResult && lastInput;

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-6">
      {/* ── Page header ──────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 rounded-lg bg-cyan-500/15 border border-cyan-500/25 flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <h1 className="text-xl font-bold text-slate-100">
              Hydropower Forecast
            </h1>
          </div>
          <p className="text-xs text-slate-500">
            Enter hydrological inputs to predict monthly generation using the
            trained Random Forest model.
          </p>
        </div>

        {showResult && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={reset}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-slate-400 hover:text-slate-200 text-xs font-medium transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            New Forecast
          </motion.button>
        )}
      </motion.div>

      {/* ── Offline/fallback notice ───────────────────────────────────────── */}
      <AnimatePresence>
        {usedFallback && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-start gap-3 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/20"
          >
            <Info className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-300 leading-relaxed">
              Backend API not reachable. Showing a client-side heuristic
              estimate for demonstration. Start the FastAPI server to use the
              trained Random Forest model.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main grid ────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        {/* ── Left: input form ─────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6 space-y-5"
        >
          {/* Form header */}
          <div className="flex items-center gap-3 pb-1">
            <div className="flex-1">
              <h2 className="text-sm font-semibold text-slate-200">
                Hydrological Inputs
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                All fields required. Values are preprocessed before inference.
              </p>
            </div>
            <div className="flex-shrink-0 px-2.5 py-1 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400 text-[10px] font-semibold">
              RF Model
            </div>
          </div>

          <div className="h-px bg-white/[0.05]" />

          <ForecastForm onSubmit={handleSubmit} isLoading={isLoading} />
        </motion.div>

        {/* ── Right: result / loading / empty state ─────────────────────── */}
        <motion.div
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, ease: "easeOut", delay: 0.06 }}
        >
          <AnimatePresence mode="wait">
            {/* Loading */}
            {isLoading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-16 flex flex-col items-center justify-center gap-4"
              >
                <LoadingSpinner size="lg" />
                <div className="text-center">
                  <p className="text-sm font-semibold text-slate-300">
                    Running Inference
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Random Forest · 200 estimators
                  </p>
                </div>
              </motion.div>
            )}

            {/* Result */}
            {showResult && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <ForecastCard result={displayResult} input={lastInput!} />
              </motion.div>
            )}

            {/* Empty state */}
            {!isLoading && !showResult && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.01] p-16 flex flex-col items-center justify-center gap-4 text-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-500/15 flex items-center justify-center">
                  <Zap className="w-7 h-7 text-cyan-500/60" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-400">
                    Awaiting Input
                  </p>
                  <p className="text-xs text-slate-600 mt-1 max-w-xs">
                    Fill in the hydrological inputs on the left and click{" "}
                    <span className="text-slate-400 font-medium">
                      Run Forecast
                    </span>{" "}
                    to generate a prediction.
                  </p>
                </div>

                {/* Feature pills */}
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  {[
                    "Rainfall Feature",
                    "Riverflow Feature",
                    "Lag-1 Generation",
                    "Month Encoding",
                    "Seasonal Interaction",
                  ].map((f) => (
                    <span
                      key={f}
                      className="text-[10px] px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/[0.06] text-slate-600"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* ── How it works strip ───────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.35 }}
        className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5"
      >
        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest mb-4">
          How the Model Works
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            {
              step: "01",
              title: "Feature Engineering",
              desc: "Rainfall × Riverflow interaction term + cyclical month encoding (sin/cos)",
              color: "text-cyan-400",
            },
            {
              step: "02",
              title: "Scaling",
              desc: "StandardScaler normalises all features to zero mean, unit variance",
              color: "text-blue-400",
            },
            {
              step: "03",
              title: "Inference",
              desc: "200-tree Random Forest ensemble averages predictions for stability",
              color: "text-violet-400",
            },
            {
              step: "04",
              title: "Output",
              desc: "Predicted generation in GWh with confidence estimate returned to UI",
              color: "text-emerald-400",
            },
          ].map((item) => (
            <div key={item.step} className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className={cn("text-xs font-black", item.color)}>
                  {item.step}
                </span>
                <span className="text-xs font-semibold text-slate-300">
                  {item.title}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(" ");
}
