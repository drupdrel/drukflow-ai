"use client";

import { motion } from "framer-motion";
import {
  Info, Brain, Droplets, BarChart2, Upload, Zap,
  GitBranch, Cpu, Globe, ExternalLink,
} from "lucide-react";

const fadeUp = (i: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: i * 0.07, duration: 0.35, ease: "easeOut" },
});

const TECH_STACK = [
  { layer: "Frontend",   items: ["Next.js 15", "TypeScript", "Tailwind CSS", "Framer Motion", "Recharts"] },
  { layer: "Backend",    items: ["FastAPI", "Python", "scikit-learn", "Pydantic v2", "Uvicorn"] },
  { layer: "ML Model",   items: ["Random Forest (200 trees)", "StandardScaler", "7 features", "R² = 0.9823"] },
  { layer: "Deployment", items: ["Vercel (frontend)", "Render (backend)", "GitHub Actions"] },
];

const PAGES = [
  { icon: BarChart2,   color: "cyan",    name: "Dashboard",         desc: "Live overview — current generation stats, recent forecasts, system health, and quick actions." },
  { icon: Zap,         color: "emerald", name: "Forecast",          desc: "Input hydrology parameters and receive an AI-powered month-ahead generation prediction with confidence interval." },
  { icon: BarChart2,   color: "blue",    name: "Analytics",         desc: "Interactive charts of 5-year hydrological trends across Bhutan's major river basins." },
  { icon: Brain,       color: "violet",  name: "Model Performance", desc: "Deep dive into Random Forest vs MLR vs LSTM metrics — RMSE, MAE, R², MAPE and radar comparison." },
  { icon: Upload,      color: "cyan",    name: "Data Upload",       desc: "Upload historical CSV/Excel data for validation and preview before model retraining." },
  { icon: Info,        color: "slate",   name: "About",             desc: "Platform overview, methodology, tech stack, and Bhutan hydropower context." },
];

const FEATURE_PIPELINE = [
  { step: 1, name: "Raw inputs",          detail: "rainfall (mm), riverflow (m³/s), month (1–12), generation_lag1 (GWh)" },
  { step: 2, name: "Lag feature",         detail: "generation_lag1 captures auto-regression — last month's output predicts this month's" },
  { step: 3, name: "Cyclical encoding",   detail: "month_sin = sin(2π·month/12), month_cos = cos(2π·month/12) — prevents Jan/Dec discontinuity" },
  { step: 4, name: "Interaction term",    detail: "rf_flow_interaction = rainfall × riverflow — captures non-linear compounding" },
  { step: 5, name: "StandardScaler",      detail: "All 7 features normalised to zero mean, unit variance before tree splitting" },
  { step: 6, name: "Random Forest",       detail: "200 estimators, max_depth=12, trained on 85% of 15-year synthetic Bhutan dataset" },
];

const COLOR_ICON: Record<string, string> = {
  cyan:   "bg-cyan-500/15 border-cyan-500/25 text-cyan-400",
  emerald:"bg-emerald-500/15 border-emerald-500/25 text-emerald-400",
  blue:   "bg-blue-500/15 border-blue-500/25 text-blue-400",
  violet: "bg-violet-500/15 border-violet-500/25 text-violet-400",
  slate:  "bg-slate-700/50 border-slate-600/40 text-slate-400",
};

export default function AboutPage() {
  return (
    <div className="p-6 space-y-6 max-w-[1200px] mx-auto">
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <motion.div {...fadeUp(0)} className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-slate-700/60 border border-white/[0.08] flex items-center justify-center">
          <Info className="w-4 h-4 text-slate-300" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-100">About DrukFlow AI</h1>
          <p className="text-xs text-slate-500">Platform overview · Methodology · Bhutan hydropower context</p>
        </div>
      </motion.div>

      {/* ── Hero card ───────────────────────────────────────────────────── */}
      <motion.div
        {...fadeUp(1)}
        className="rounded-2xl border border-white/[0.06] bg-gradient-to-br from-cyan-500/[0.06] to-violet-500/[0.04] p-8 relative overflow-hidden"
      >
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" />
        <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-cyan-500/[0.04] blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <Droplets className="w-6 h-6 text-cyan-400" />
            <span className="text-lg font-black text-slate-100 tracking-tight">DrukFlow AI</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-semibold">v1.0</span>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
            DrukFlow AI is an end-to-end hydropower generation forecasting platform purpose-built for Bhutan&apos;s
            river basin network. It combines real hydrological input parameters with a trained Random Forest
            ensemble to produce month-ahead predictions with confidence intervals — enabling energy planners
            to make more informed decisions about reservoir operations, grid dispatch, and export commitments.
          </p>
          <div className="flex flex-wrap gap-3 mt-5">
            {["Hydropower Forecasting", "Bhutan River Basins", "Random Forest ML", "Open Source"].map((tag) => (
              <span key={tag} className="text-[10px] px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.07] text-slate-400">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </motion.div>

      {/* ── Pages overview ──────────────────────────────────────────────── */}
      <motion.div {...fadeUp(2)} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
        <h2 className="text-sm font-semibold text-slate-200 mb-4">Platform Pages</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {PAGES.map(({ icon: Icon, color, name, desc }) => (
            <div key={name} className="flex items-start gap-3 p-4 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.04] transition-colors">
              <div className={`w-8 h-8 rounded-xl border flex items-center justify-center flex-shrink-0 ${COLOR_ICON[color]}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-200">{name}</p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ── Feature engineering pipeline ─────────────────────────────── */}
      <motion.div {...fadeUp(3)} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
        <div className="flex items-center gap-2 mb-5">
          <Brain className="w-4 h-4 text-violet-400" />
          <h2 className="text-sm font-semibold text-slate-200">Feature Engineering Pipeline</h2>
        </div>
        <div className="space-y-2">
          {FEATURE_PIPELINE.map(({ step, name, detail }) => (
            <div key={step} className="flex items-start gap-4">
              <div className="flex-shrink-0 flex flex-col items-center">
                <div className="w-6 h-6 rounded-lg bg-violet-500/15 border border-violet-500/25 flex items-center justify-center text-[10px] font-black text-violet-400">
                  {step}
                </div>
                {step < FEATURE_PIPELINE.length && (
                  <div className="w-px h-4 bg-violet-500/15 mt-1" />
                )}
              </div>
              <div className="pb-3">
                <p className="text-xs font-semibold text-slate-300">{name}</p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{detail}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ── Tech stack ──────────────────────────────────────────────────── */}
      <motion.div {...fadeUp(4)} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
        <div className="flex items-center gap-2 mb-4">
          <Cpu className="w-4 h-4 text-blue-400" />
          <h2 className="text-sm font-semibold text-slate-200">Tech Stack</h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {TECH_STACK.map(({ layer, items }) => (
            <div key={layer} className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-2.5">{layer}</p>
              <ul className="space-y-1.5">
                {items.map((item) => (
                  <li key={item} className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <span className="w-1 h-1 rounded-full bg-slate-600 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ── Bhutan hydropower context ────────────────────────────────── */}
      <motion.div {...fadeUp(5)} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center flex-shrink-0">
            <Globe className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-300 mb-2">Bhutan Hydropower Context</h3>
            <p className="text-xs text-slate-400 leading-relaxed max-w-3xl mb-3">
              Bhutan&apos;s economy is deeply tied to hydropower — it accounts for over 30% of GDP and nearly
              all electricity exports to India. The country&apos;s installed capacity exceeds 2,300 MW across
              five major river basins, with generation highly seasonal due to the South Asian monsoon (June–September).
              Peak river discharge follows monsoon inflows with a 1–2 month lag as reservoir storage smooths variability.
              Accurate month-ahead forecasting is therefore critical for reservoir drawdown planning, grid stability,
              and optimising bilateral energy trade agreements.
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                "Wang Chhu", "Puna Tsang Chhu", "Mangde Chhu", "Kuri Chhu", "Drangme Chhu",
              ].map((r) => (
                <span key={r} className="text-[10px] px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                  {r}
                </span>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Architecture diagram (text) ──────────────────────────────── */}
      <motion.div {...fadeUp(6)} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
        <div className="flex items-center gap-2 mb-4">
          <GitBranch className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-slate-200">System Architecture</h2>
        </div>
        <div className="overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max text-[11px]">
            {[
              { label: "User Browser", color: "border-cyan-500/30 text-cyan-400 bg-cyan-500/[0.06]" },
              { label: "Next.js 15 (Vercel)", color: "border-blue-500/30 text-blue-400 bg-blue-500/[0.06]" },
              { label: "FastAPI (Render)", color: "border-violet-500/30 text-violet-400 bg-violet-500/[0.06]" },
              { label: "RF Model (.pkl)", color: "border-emerald-500/30 text-emerald-400 bg-emerald-500/[0.06]" },
            ].map((node, i, arr) => (
              <div key={node.label} className="flex items-center gap-2">
                <div className={`px-3 py-2 rounded-xl border font-semibold ${node.color}`}>
                  {node.label}
                </div>
                {i < arr.length - 1 && (
                  <div className="flex items-center gap-1 text-slate-600">
                    <div className="w-6 h-px bg-slate-700" />
                    <ExternalLink className="w-3 h-3" />
                    <div className="w-6 h-px bg-slate-700" />
                  </div>
                )}
              </div>
            ))}
          </div>
          <p className="text-[10px] text-slate-600 mt-3">
            REST API · JSON over HTTPS · CORS-restricted to Vercel domain in production
          </p>
        </div>
      </motion.div>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <motion.div {...fadeUp(7)} className="text-center py-4">
        <p className="text-[11px] text-slate-600">
          DrukFlow AI · Built for Bhutan&apos;s energy planning community ·{" "}
          <span className="text-slate-500">Open source</span>
        </p>
      </motion.div>
    </div>
  );
}
