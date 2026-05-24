"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ModelInfoResponse, ModelMetricsEntry } from "@/services/api";

type ModelKey = "random_forest" | "mlr" | "lstm";

const MODEL_DISPLAY: Record<ModelKey, { label: string; color: string; badge: string }> = {
  random_forest: {
    label: "Random Forest",
    color: "text-violet-400",
    badge: "bg-violet-500/10 border-violet-500/20 text-violet-400",
  },
  mlr: {
    label: "Multiple Linear Reg.",
    color: "text-blue-400",
    badge: "bg-blue-500/10 border-blue-500/20 text-blue-400",
  },
  lstm: {
    label: "LSTM Neural Net",
    color: "text-amber-400",
    badge: "bg-amber-500/10 border-amber-500/20 text-amber-400",
  },
};

const METRICS: { key: keyof ModelMetricsEntry; label: string; unit: string; lowerIsBetter: boolean }[] = [
  { key: "rmse", label: "RMSE",  unit: "GWh", lowerIsBetter: true  },
  { key: "mae",  label: "MAE",   unit: "GWh", lowerIsBetter: true  },
  { key: "r2",   label: "R²",    unit: "",    lowerIsBetter: false  },
  { key: "mape", label: "MAPE",  unit: "%",   lowerIsBetter: true   },
];

function bestValue(metrics: ModelInfoResponse["metrics"], key: keyof ModelMetricsEntry, lowerIsBetter: boolean): number {
  const vals = (["random_forest","mlr","lstm"] as ModelKey[])
    .map((m) => metrics[m][key] as number ?? (lowerIsBetter ? Infinity : -Infinity));
  return lowerIsBetter ? Math.min(...vals) : Math.max(...vals);
}

interface Props { metrics: ModelInfoResponse["metrics"] }

export default function ModelComparisonTable({ metrics }: Props) {
  const models: ModelKey[] = ["random_forest", "mlr", "lstm"];

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/[0.06]">
            <th className="text-left py-3 px-4 text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Model</th>
            {METRICS.map((m) => (
              <th key={m.key} className="text-right py-3 px-4 text-[10px] font-semibold text-slate-500 uppercase tracking-widest">
                {m.label} {m.unit && <span className="text-slate-600 normal-case">({m.unit})</span>}
              </th>
            ))}
            <th className="text-center py-3 px-4 text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Best</th>
          </tr>
        </thead>
        <tbody>
          {models.map((modelKey, i) => {
            const m     = metrics[modelKey];
            const disp  = MODEL_DISPLAY[modelKey];
            // RF wins in RMSE, MLR wins in MAE and R² on this synthetic dataset
            const winsCount = METRICS.filter(({ key, lowerIsBetter }) => {
              const val  = m[key] as number;
              const best = bestValue(metrics, key, lowerIsBetter);
              return Math.abs(val - best) < 0.001;
            }).length;

            return (
              <motion.tr
                key={modelKey}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.07 }}
                className={cn(
                  "border-b border-white/[0.04] transition-colors hover:bg-white/[0.02]",
                  modelKey === "random_forest" && "bg-violet-500/[0.03]"
                )}
              >
                {/* Model name */}
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-2.5">
                    {modelKey === "random_forest" && <Trophy className="w-3.5 h-3.5 text-violet-400 flex-shrink-0" />}
                    <div>
                      <p className={cn("text-sm font-semibold", disp.color)}>{disp.label}</p>
                      {m.note && <p className="text-[10px] text-slate-600">{m.note}</p>}
                    </div>
                  </div>
                </td>

                {/* Metric cells */}
                {METRICS.map(({ key, lowerIsBetter, unit }) => {
                  const val  = m[key] as number | undefined;
                  const best = bestValue(metrics, key, lowerIsBetter);
                  const isBest = val !== undefined && Math.abs(val - best) < 0.001;

                  return (
                    <td key={key} className="py-3.5 px-4 text-right">
                      <span className={cn(
                        "tabular-nums font-semibold",
                        isBest ? "text-emerald-400" : "text-slate-300"
                      )}>
                        {val !== undefined ? (key === "r2" ? val.toFixed(4) : val.toFixed(2)) : "—"}
                        {unit && <span className="text-slate-500 font-normal ml-0.5 text-[10px]">{unit}</span>}
                      </span>
                    </td>
                  );
                })}

                {/* Best-metric count badge */}
                <td className="py-3.5 px-4 text-center">
                  {winsCount > 0 ? (
                    <div className="flex items-center justify-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-[11px] text-emerald-400 font-semibold">{winsCount}</span>
                    </div>
                  ) : (
                    <span className="text-slate-600 text-[11px]">—</span>
                  )}
                </td>
              </motion.tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
