"use client";

import { motion } from "framer-motion";
import { Upload, Info, AlertCircle, CheckCircle2, FileSpreadsheet } from "lucide-react";
import UploadPanel from "@/components/upload/UploadPanel";

const fadeUp = (i: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: i * 0.07, duration: 0.35, ease: "easeOut" },
});

const REQUIRED_COLUMNS = [
  { name: "rainfall",        type: "number",  desc: "Monthly total precipitation in millimetres", example: "285" },
  { name: "riverflow",       type: "number",  desc: "Mean monthly river discharge in m³/s",        example: "682" },
  { name: "month",           type: "integer", desc: "Calendar month (1 = January, 12 = December)", example: "6" },
  { name: "generation_lag1", type: "number",  desc: "Previous month's generation output in GWh",   example: "97" },
  { name: "generation",      type: "number",  desc: "Actual generation output this month (GWh)",   example: "130" },
];

export default function UploadPage() {
  return (
    <div className="p-6 space-y-6 max-w-[1200px] mx-auto">
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <motion.div {...fadeUp(0)} className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-500/25 flex items-center justify-center">
          <Upload className="w-4 h-4 text-cyan-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-100">Data Upload</h1>
          <p className="text-xs text-slate-500">Import historical CSV or Excel data to validate or extend the model</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* ── Upload panel (left, wider) ───────────────────────────────── */}
        <motion.div {...fadeUp(1)} className="xl:col-span-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
          <UploadPanel />
        </motion.div>

        {/* ── Right column: format guide + tips ───────────────────────── */}
        <div className="xl:col-span-2 space-y-4">
          {/* Required columns card */}
          <motion.div {...fadeUp(2)} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
            <div className="flex items-center gap-2 mb-4">
              <FileSpreadsheet className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-semibold text-slate-200">Required Columns</h2>
            </div>
            <div className="space-y-2.5">
              {REQUIRED_COLUMNS.map((col) => (
                <div
                  key={col.name}
                  className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.05]"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <code className="text-xs font-mono text-cyan-300">{col.name}</code>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/[0.06] text-slate-500 font-semibold uppercase">
                        {col.type}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{col.desc}</p>
                    <p className="text-[10px] text-slate-600 mt-0.5">
                      e.g. <span className="font-mono text-slate-400">{col.example}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Guidelines */}
          <motion.div {...fadeUp(3)} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
            <div className="flex items-center gap-2 mb-3">
              <Info className="w-4 h-4 text-blue-400" />
              <h2 className="text-sm font-semibold text-slate-200">Upload Guidelines</h2>
            </div>
            <ul className="space-y-2">
              {[
                "First row must be the column header row",
                "Accepted formats: CSV (.csv) and Excel (.xlsx)",
                "Maximum file size: 10 MB",
                "Minimum recommended rows: 12 (one full year)",
                "No merged cells or multi-row headers in Excel",
                "Missing values in any column will be flagged",
              ].map((tip) => (
                <li key={tip} className="flex items-start gap-2 text-[11px] text-slate-500">
                  <span className="w-1 h-1 rounded-full bg-slate-600 flex-shrink-0 mt-1.5" />
                  {tip}
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Warning card */}
          <motion.div
            {...fadeUp(4)}
            className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.04] p-4"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-amber-300 mb-1">Preview only</p>
                <p className="text-[11px] text-amber-500/80 leading-relaxed">
                  Uploaded data is validated and previewed here. To retrain the model with new data,
                  run the seeding script in the backend (
                  <code className="font-mono">scripts/seed_model.py</code>) with your CSV as input.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
