"use client";

import { motion } from "framer-motion";
import { BarChart2, CloudRain, Waves, Zap, Droplets, Info } from "lucide-react";
import { useAnalytics } from "@/hooks/useAnalytics";
import MonthlyTrendChart from "@/components/analytics/MonthlyTrendChart";
import SeasonalBarChart   from "@/components/analytics/SeasonalBarChart";
import AnnualAreaChart    from "@/components/analytics/AnnualAreaChart";
import LoadingSpinner     from "@/components/ui/LoadingSpinner";
import { cn } from "@/lib/utils";

const SEASON_COLORS: Record<string, { bg: string; border: string; dot: string }> = {
  Winter: { bg: "from-blue-500/10 to-blue-600/[0.03]",    border: "border-blue-500/20",    dot: "bg-blue-400"    },
  Spring: { bg: "from-emerald-500/10 to-emerald-600/[0.03]", border: "border-emerald-500/20", dot: "bg-emerald-400" },
  Summer: { bg: "from-cyan-500/10 to-cyan-600/[0.03]",    border: "border-cyan-500/20",    dot: "bg-cyan-400"    },
  Autumn: { bg: "from-amber-500/10 to-amber-600/[0.03]",  border: "border-amber-500/20",   dot: "bg-amber-400"   },
};

const fadeUp = (i: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: i * 0.07, duration: 0.35, ease: "easeOut" },
});

export default function AnalyticsPage() {
  const { data, isLoading, isOffline } = useAnalytics();

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <motion.div {...fadeUp(0)} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-blue-500/25 flex items-center justify-center">
            <BarChart2 className="w-4 h-4 text-blue-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-100">Analytics</h1>
            <p className="text-xs text-slate-500">Hydrological trends · Bhutan river basins · 2021–2025</p>
          </div>
        </div>

        {isOffline && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs">
            <Info className="w-3.5 h-3.5" />
            Showing cached data — start backend for live updates
          </div>
        )}
      </motion.div>

      {/* ── Loading ─────────────────────────────────────────────────────── */}
      {isLoading ? (
        <div className="h-64 flex items-center justify-center">
          <LoadingSpinner size="lg" label="Loading analytics…" />
        </div>
      ) : (
        <>
          {/* ── Seasonal stat cards ────────────────────────────────────── */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {data.seasonal.map((s, i) => {
              const c = SEASON_COLORS[s.season] ?? SEASON_COLORS.Winter;
              return (
                <motion.div
                  key={s.season}
                  {...fadeUp(i)}
                  className={cn(
                    "rounded-2xl border p-5 bg-gradient-to-br overflow-hidden relative",
                    c.bg, c.border
                  )}
                >
                  <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
                  <div className="flex items-center gap-2 mb-3">
                    <span className={cn("w-2 h-2 rounded-full", c.dot)} />
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">{s.season}</span>
                    <span className="text-[10px] text-slate-600 ml-auto">{s.months}</span>
                  </div>
                  <p className="text-3xl font-black text-slate-100 tabular-nums leading-none">{s.avg_generation}</p>
                  <p className="text-xs text-slate-400 mt-1">avg GWh / month</p>
                  <div className="mt-3 space-y-1">
                    <div className="flex justify-between text-[10px]">
                      <span className="text-slate-500 flex items-center gap-1"><CloudRain className="w-3 h-3"/>Rain</span>
                      <span className="text-slate-300 font-medium">{s.avg_rainfall} mm</span>
                    </div>
                    <div className="flex justify-between text-[10px]">
                      <span className="text-slate-500 flex items-center gap-1"><Waves className="w-3 h-3"/>Flow</span>
                      <span className="text-slate-300 font-medium">{s.avg_riverflow} m³/s</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* ── Monthly trends (big chart) ──────────────────────────────── */}
          <motion.div {...fadeUp(4)} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-sm font-semibold text-slate-200">Monthly Hydrological Trends</h2>
                <p className="text-xs text-slate-500 mt-0.5">12-month average — rainfall (mm), riverflow (m³/s), generation (GWh)</p>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-slate-600">
                {[
                  { color: "bg-cyan-400",   label: "Rainfall"   },
                  { color: "bg-blue-400",   label: "Riverflow"  },
                  { color: "bg-emerald-400",label: "Generation" },
                ].map((l) => (
                  <span key={l.label} className="flex items-center gap-1.5">
                    <span className={cn("w-2.5 h-2.5 rounded-sm", l.color)} />
                    {l.label}
                  </span>
                ))}
              </div>
            </div>
            <MonthlyTrendChart data={data.monthly} />
          </motion.div>

          {/* ── Bottom row: Seasonal + Annual ──────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Seasonal grouped bars */}
            <motion.div {...fadeUp(5)} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
              <h2 className="text-sm font-semibold text-slate-200 mb-1">Seasonal Comparison</h2>
              <p className="text-xs text-slate-500 mb-5">Average generation & rainfall by season</p>
              <SeasonalBarChart data={data.seasonal} />
            </motion.div>

            {/* Annual generation trend */}
            <motion.div {...fadeUp(6)} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
              <h2 className="text-sm font-semibold text-slate-200 mb-1">Annual Generation Trend</h2>
              <p className="text-xs text-slate-500 mb-5">Total GWh per year · 2021–2025</p>
              <AnnualAreaChart data={data.annual} />
            </motion.div>
          </div>

          {/* ── Monthly data table ─────────────────────────────────────── */}
          <motion.div {...fadeUp(7)} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
            <h2 className="text-sm font-semibold text-slate-200 mb-4">Monthly Data Table</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    {["Month", "Rainfall (mm)", "Riverflow (m³/s)", "Generation (GWh)", "Season"].map((h) => (
                      <th key={h} className="text-left py-2.5 px-3 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.monthly.map((row, i) => {
                    const season = [12,1,2].includes(row.month_num) ? "Winter"
                      : [3,4,5].includes(row.month_num) ? "Spring"
                      : [6,7,8].includes(row.month_num) ? "Summer" : "Autumn";
                    const sc = SEASON_COLORS[season];
                    return (
                      <tr key={row.month} className={cn("border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors", i % 2 === 0 ? "" : "bg-white/[0.01]")}>
                        <td className="py-2.5 px-3 font-semibold text-slate-200">{row.month}</td>
                        <td className="py-2.5 px-3 text-cyan-400 tabular-nums">{row.rainfall}</td>
                        <td className="py-2.5 px-3 text-blue-400 tabular-nums">{row.riverflow}</td>
                        <td className="py-2.5 px-3 text-emerald-400 font-semibold tabular-nums">{row.generation}</td>
                        <td className="py-2.5 px-3">
                          <span className={cn("text-[10px] px-2 py-0.5 rounded-full border", sc.bg.split(" ")[0].replace("from-","bg-").replace("/10",""), sc.border,
                            season === "Winter" ? "text-blue-400" : season === "Spring" ? "text-emerald-400" : season === "Summer" ? "text-cyan-400" : "text-amber-400"
                          )}>
                            {season}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* ── Bhutan context footer ──────────────────────────────────── */}
          <motion.div {...fadeUp(8)} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center flex-shrink-0">
                <Droplets className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-slate-300 mb-1.5">Bhutan Hydropower Context</h3>
                <p className="text-xs text-slate-500 leading-relaxed max-w-3xl">
                  Bhutan&apos;s hydropower generation is highly seasonal, driven by the South Asian monsoon (June–September).
                  The Wang Chhu, Puna Tsang Chhu, Mangde Chhu, Kuri Chhu, and Drangme Chhu river basins collectively
                  support over 2,300 MW of installed capacity. Peak generation follows peak monsoon inflows
                  with a 1–2 month lag as reservoir storage buffers discharge variability.
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {["Wang Chhu", "Puna Tsang Chhu", "Mangde Chhu", "Kuri Chhu", "Drangme Chhu"].map((r) => (
                    <span key={r} className="text-[10px] px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400">{r}</span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </div>
  );
}
