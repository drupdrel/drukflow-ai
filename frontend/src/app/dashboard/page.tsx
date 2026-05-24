"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  CloudRain,
  Waves,
  Zap,
  BarChart2,
  Brain,
  Upload,
  ArrowRight,
  Droplets,
  Activity,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import StatCard from "@/components/ui/StatCard";
import MiniSparkline from "@/components/dashboard/MiniSparkline";
import ActivityFeed, {
  type ActivityItem,
} from "@/components/dashboard/ActivityFeed";
import { cn } from "@/lib/utils";

// ─── Mock hydrological data (12 months) ──────────────────────────────────────
// Reflects realistic Bhutan monsoon pattern: peak Jul–Aug, dry Jan–Feb

const MONTHLY_DATA = [
  { month: "Jan", rainfall: 15, riverflow: 180, generation: 45 },
  { month: "Feb", rainfall: 22, riverflow: 162, generation: 42 },
  { month: "Mar", rainfall: 52, riverflow: 224, generation: 56 },
  { month: "Apr", rainfall: 88, riverflow: 315, generation: 74 },
  { month: "May", rainfall: 158, riverflow: 455, generation: 97 },
  { month: "Jun", rainfall: 285, riverflow: 682, generation: 130 },
  { month: "Jul", rainfall: 378, riverflow: 925, generation: 167 },
  { month: "Aug", rainfall: 362, riverflow: 985, generation: 186 },
  { month: "Sep", rainfall: 218, riverflow: 848, generation: 171 },
  { month: "Oct", rainfall: 92, riverflow: 618, generation: 147 },
  { month: "Nov", rainfall: 32, riverflow: 348, generation: 94 },
  { month: "Dec", rainfall: 16, riverflow: 228, generation: 58 },
];

const RECENT_ACTIVITY: ActivityItem[] = [
  {
    id: "1",
    month: "Jun 2026",
    prediction: 132.4,
    rainfall: 280,
    riverflow: 680,
    time: "2 min ago",
    confidence: "high",
  },
  {
    id: "2",
    month: "May 2026",
    prediction: 98.2,
    rainfall: 155,
    riverflow: 450,
    time: "1 hr ago",
    confidence: "high",
  },
  {
    id: "3",
    month: "Apr 2026",
    prediction: 72.8,
    rainfall: 88,
    riverflow: 310,
    time: "3 hrs ago",
    confidence: "medium",
  },
  {
    id: "4",
    month: "Aug 2025",
    prediction: 185.1,
    rainfall: 360,
    riverflow: 980,
    time: "Yesterday",
    confidence: "high",
  },
  {
    id: "5",
    month: "Jul 2025",
    prediction: 168.7,
    rainfall: 378,
    riverflow: 925,
    time: "Yesterday",
    confidence: "high",
  },
];

const QUICK_ACTIONS = [
  {
    label: "Run Forecast",
    desc: "Predict generation from inputs",
    href: "/forecast",
    icon: Zap,
    color: "text-cyan-400",
    bg: "bg-cyan-500/10 border-cyan-500/20 hover:bg-cyan-500/15",
  },
  {
    label: "Analytics",
    desc: "Explore trends & seasonality",
    href: "/analytics",
    icon: BarChart2,
    color: "text-blue-400",
    bg: "bg-blue-500/10 border-blue-500/20 hover:bg-blue-500/15",
  },
  {
    label: "Model Report",
    desc: "RF vs MLR vs LSTM metrics",
    href: "/model-performance",
    icon: Brain,
    color: "text-violet-400",
    bg: "bg-violet-500/10 border-violet-500/20 hover:bg-violet-500/15",
  },
  {
    label: "Upload Data",
    desc: "Import CSV or Excel files",
    href: "/upload",
    icon: Upload,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-500/20 hover:bg-emerald-500/15",
  },
];

const SPARKLINE_CHARTS = [
  {
    label: "Rainfall",
    unit: "mm",
    color: "#06b6d4",
    gradientId: "rain-grad",
    data: MONTHLY_DATA.map((d) => ({ month: d.month, value: d.rainfall })),
    current: "285 mm",
    peak: "378 mm (Jul)",
  },
  {
    label: "Riverflow",
    unit: "m³/s",
    color: "#3b82f6",
    gradientId: "flow-grad",
    data: MONTHLY_DATA.map((d) => ({ month: d.month, value: d.riverflow })),
    current: "682 m³/s",
    peak: "985 m³/s (Aug)",
  },
  {
    label: "Generation",
    unit: "GWh",
    color: "#10b981",
    gradientId: "gen-grad",
    data: MONTHLY_DATA.map((d) => ({ month: d.month, value: d.generation })),
    current: "130 GWh",
    peak: "186 GWh (Aug)",
  },
];

// ─── Fade-in container variant ────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.35, ease: "easeOut" },
  }),
};

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <motion.section
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-br from-slate-900/80 via-[#0d1630] to-[#060b18] p-8"
      >
        {/* Background glow blobs */}
        <div className="absolute top-0 right-0 w-96 h-56 bg-cyan-500/[0.06] rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-64 h-40 bg-blue-500/[0.06] rounded-full blur-3xl pointer-events-none" />
        {/* Top shimmer */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" />

        <div className="relative flex flex-col lg:flex-row lg:items-center gap-8">
          {/* Left: text */}
          <div className="flex-1 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-[0_0_16px_rgba(6,182,212,0.5)]">
                <Droplets className="w-4 h-4 text-white" />
              </div>
              <span className="text-xs font-semibold text-cyan-400 tracking-widest uppercase">
                DrukFlow AI
              </span>
            </div>

            <div>
              <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">
                <span className="bg-gradient-to-r from-cyan-300 via-blue-300 to-emerald-300 bg-clip-text text-transparent">
                  AI-Powered
                </span>
                <br />
                <span className="text-slate-100">Hydropower Forecasting</span>
              </h1>
              <p className="mt-3 text-slate-400 text-sm leading-relaxed max-w-lg">
                Predict hydropower generation for Bhutan&apos;s river systems
                using Random Forest ML — trained on rainfall, riverflow, and
                seasonal hydrological patterns.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/forecast">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold shadow-[0_0_20px_rgba(6,182,212,0.35)] hover:shadow-[0_0_28px_rgba(6,182,212,0.5)] transition-shadow duration-200"
                >
                  <Zap className="w-4 h-4" />
                  Run Forecast
                  <ArrowRight className="w-3.5 h-3.5" />
                </motion.button>
              </Link>
              <Link href="/analytics">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.10] text-slate-200 text-sm font-medium hover:bg-white/[0.08] transition-colors duration-150"
                >
                  <BarChart2 className="w-4 h-4" />
                  View Analytics
                </motion.button>
              </Link>
            </div>
          </div>

          {/* Right: key metrics strip */}
          <div className="lg:w-72 flex flex-col gap-2.5">
            {[
              {
                label: "Model",
                value: "Random Forest",
                icon: Brain,
                color: "text-violet-400",
              },
              {
                label: "R² Accuracy",
                value: "0.943",
                icon: TrendingUp,
                color: "text-emerald-400",
              },
              {
                label: "Data Points",
                value: "1,440 records",
                icon: Activity,
                color: "text-blue-400",
              },
              {
                label: "Rivers Monitored",
                value: "5 Chhu basins",
                icon: Waves,
                color: "text-cyan-400",
              },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.07, duration: 0.3 }}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06]"
                >
                  <Icon className={cn("w-4 h-4 flex-shrink-0", item.color)} />
                  <span className="text-xs text-slate-500">{item.label}</span>
                  <span className="ml-auto text-xs font-semibold text-slate-200">
                    {item.value}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* ── Stat Cards ────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Avg Monthly Rainfall"
          value="142"
          unit="mm"
          icon={<CloudRain className="w-full h-full" />}
          color="cyan"
          trend={{ value: 8.3, label: "vs last yr" }}
          index={0}
        />
        <StatCard
          title="Avg Riverflow"
          value="498"
          unit="m³/s"
          icon={<Waves className="w-full h-full" />}
          color="blue"
          trend={{ value: 5.1, label: "vs last yr" }}
          index={1}
        />
        <StatCard
          title="Avg Generation"
          value="105"
          unit="GWh"
          icon={<Zap className="w-full h-full" />}
          color="emerald"
          trend={{ value: 12.4, label: "vs last yr" }}
          index={2}
        />
        <StatCard
          title="Forecasts Run"
          value="248"
          icon={<Activity className="w-full h-full" />}
          color="violet"
          trend={{ value: 0, label: "this month" }}
          description="Total predictions generated"
          index={3}
        />
      </div>

      {/* ── Main 3-column grid ────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* ── Left column (2 cols) ─────────────────────────────────────── */}
        <div className="xl:col-span-2 space-y-6">
          {/* Live Forecast Summary */}
          <motion.div
            custom={0}
            initial="hidden"
            animate="show"
            variants={fadeUp}
            className="relative rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/[0.07] to-blue-600/[0.03] p-6 overflow-hidden"
          >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent" />
            <div className="absolute top-4 right-6 w-40 h-24 bg-cyan-400/[0.05] rounded-full blur-2xl pointer-events-none" />

            <div className="flex flex-col sm:flex-row sm:items-start gap-6">
              {/* Prediction display */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
                  <span className="text-xs font-semibold text-emerald-400 uppercase tracking-widest">
                    Latest Prediction
                  </span>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="text-6xl font-black text-slate-100 tabular-nums leading-none">
                    132.4
                  </span>
                  <span className="text-xl font-semibold text-slate-400">
                    GWh
                  </span>
                </div>

                <p className="text-xs text-slate-500 mt-2">
                  June 2026 · Wang Chhu Basin
                </p>

                <div className="flex flex-wrap gap-2 mt-4">
                  {[
                    { label: "Confidence", value: "High", color: "emerald" },
                    { label: "Model", value: "Random Forest", color: "violet" },
                    { label: "RMSE", value: "±4.2 GWh", color: "blue" },
                  ].map((badge) => (
                    <span
                      key={badge.label}
                      className={cn(
                        "text-[11px] px-2.5 py-1 rounded-lg border font-medium",
                        badge.color === "emerald"
                          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                          : badge.color === "violet"
                          ? "bg-violet-500/10 border-violet-500/20 text-violet-400"
                          : "bg-blue-500/10 border-blue-500/20 text-blue-400"
                      )}
                    >
                      {badge.label}:{" "}
                      <span className="text-slate-200">{badge.value}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Input summary */}
              <div className="sm:w-52 space-y-2 flex-shrink-0">
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-3">
                  Inputs Used
                </p>
                {[
                  { icon: CloudRain, label: "Rainfall", val: "280 mm" },
                  { icon: Waves, label: "Riverflow", val: "680 m³/s" },
                  { icon: Zap, label: "Prev. Gen.", val: "118 GWh" },
                  { icon: Activity, label: "Month", val: "June" },
                ].map((row) => {
                  const Icon = row.icon;
                  return (
                    <div
                      key={row.label}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-white/[0.03] border border-white/[0.05]"
                    >
                      <Icon className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                      <span className="text-xs text-slate-500 flex-1">
                        {row.label}
                      </span>
                      <span className="text-xs font-semibold text-slate-200">
                        {row.val}
                      </span>
                    </div>
                  );
                })}

                <Link href="/forecast" className="block pt-1">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/25 text-cyan-400 text-xs font-semibold hover:bg-cyan-500/20 transition-colors duration-150"
                  >
                    New Forecast
                    <ArrowRight className="w-3.5 h-3.5" />
                  </motion.button>
                </Link>
              </div>
            </div>
          </motion.div>

          {/* Trend sparkline charts */}
          <motion.div
            custom={1}
            initial="hidden"
            animate="show"
            variants={fadeUp}
            className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-sm font-semibold text-slate-200">
                  12-Month Hydrological Trends
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Jan – Dec · Bhutan monsoon pattern
                </p>
              </div>
              <span className="text-[11px] px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 font-medium">
                2025–2026
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {SPARKLINE_CHARTS.map((chart) => (
                <div key={chart.label} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: chart.color }}
                      />
                      <span className="text-xs font-semibold text-slate-300">
                        {chart.label}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {chart.current}
                    </span>
                  </div>

                  <MiniSparkline
                    data={chart.data}
                    color={chart.color}
                    gradientId={chart.gradientId}
                    unit={chart.unit}
                    height={60}
                  />

                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-600">Peak:</span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {chart.peak}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* ── Right column ──────────────────────────────────────────────── */}
        <div className="space-y-5">
          {/* Quick actions */}
          <motion.div
            custom={2}
            initial="hidden"
            animate="show"
            variants={fadeUp}
            className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5"
          >
            <h2 className="text-sm font-semibold text-slate-200 mb-4">
              Quick Actions
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              {QUICK_ACTIONS.map((action, i) => {
                const Icon = action.icon;
                return (
                  <Link key={action.href} href={action.href}>
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.35 + i * 0.06 }}
                      whileHover={{ scale: 1.03, y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      className={cn(
                        "flex flex-col gap-2 p-3.5 rounded-xl border cursor-pointer transition-colors duration-150",
                        action.bg
                      )}
                    >
                      <Icon className={cn("w-4.5 h-4.5", action.color)} />
                      <div>
                        <p className="text-xs font-semibold text-slate-200 leading-tight">
                          {action.label}
                        </p>
                        <p className="text-[10px] text-slate-500 leading-tight mt-0.5">
                          {action.desc}
                        </p>
                      </div>
                    </motion.div>
                  </Link>
                );
              })}
            </div>
          </motion.div>

          {/* System status */}
          <motion.div
            custom={3}
            initial="hidden"
            animate="show"
            variants={fadeUp}
            className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5"
          >
            <h2 className="text-sm font-semibold text-slate-200 mb-4">
              System Status
            </h2>
            <div className="space-y-2.5">
              {[
                { label: "API Backend", status: "Online", ok: true },
                { label: "ML Model (RF)", status: "Loaded", ok: true },
                { label: "Data Pipeline", status: "Active", ok: true },
                { label: "Last Retrain", status: "14 days ago", ok: true },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    <span className="text-xs text-slate-400">{item.label}</span>
                  </div>
                  <span className="text-xs font-medium text-emerald-400">
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Recent activity */}
          <motion.div
            custom={4}
            initial="hidden"
            animate="show"
            variants={fadeUp}
            className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-200">
                Recent Forecasts
              </h2>
              <Link
                href="/forecast"
                className="text-[11px] text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                View all →
              </Link>
            </div>
            <ActivityFeed items={RECENT_ACTIVITY} />
          </motion.div>
        </div>
      </div>

      {/* ── Footer note ───────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="text-center py-2"
      >
        <p className="text-xs text-slate-700">
          DrukFlow AI v1.0 · Random Forest · Bhutan Hydropower Analytics ·{" "}
          <span className="text-slate-600">Data updated monthly</span>
        </p>
      </motion.div>
    </div>
  );
}
