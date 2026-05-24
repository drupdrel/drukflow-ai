"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CloudRain, Waves, Zap, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { FORECAST_DEFAULTS, MONTHS } from "@/constants";
import type { ForecastInput } from "@/types";

const PRESETS = [
  {
    label: "Monsoon Peak",
    desc: "Jul — heavy inflows",
    color: "border-cyan-500/30 hover:bg-cyan-500/10 text-cyan-400",
    values: {
      Rainfall_Chapcha_mm: 378,
      Rainfall_Chukha_mm: 320,
      Riverflow_cumecs: 925,
      Generation_lag1: 130,
    },
  },
  {
    label: "Spring Melt",
    desc: "Apr — rising flows",
    color: "border-emerald-500/30 hover:bg-emerald-500/10 text-emerald-400",
    values: {
      Rainfall_Chapcha_mm: 88,
      Rainfall_Chukha_mm: 72,
      Riverflow_cumecs: 315,
      Generation_lag1: 56,
    },
  },
  {
    label: "Dry Season",
    desc: "Jan — low flows",
    color: "border-blue-500/30 hover:bg-blue-500/10 text-blue-400",
    values: {
      Rainfall_Chapcha_mm: 15,
      Rainfall_Chukha_mm: 10,
      Riverflow_cumecs: 180,
      Generation_lag1: 58,
    },
  },
];

interface FieldConfig {
  key: keyof ForecastInput;
  label: string;
  unit: string;
  icon: React.ReactNode;
  min: number;
  max: number;
  step: number;
  placeholder: string;
  description: string;
}

const FIELDS: FieldConfig[] = [
  {
    key: "Rainfall_Chapcha_mm",
    label: "Rainfall — Chapcha",
    unit: "mm",
    icon: <CloudRain className="w-4 h-4" />,
    min: 0,
    max: 2000,
    step: 1,
    placeholder: "0 – 2000",
    description: "Monthly total rainfall at Chapcha station",
  },
  {
    key: "Rainfall_Chukha_mm",
    label: "Rainfall — Chukha",
    unit: "mm",
    icon: <CloudRain className="w-4 h-4" />,
    min: 0,
    max: 2000,
    step: 1,
    placeholder: "0 – 2000",
    description: "Monthly total rainfall at Chukha station",
  },
  {
    key: "Riverflow_cumecs",
    label: "Riverflow",
    unit: "m³/s",
    icon: <Waves className="w-4 h-4" />,
    min: 0,
    max: 10000,
    step: 1,
    placeholder: "0 – 10000",
    description: "Mean monthly river discharge (cumecs)",
  },
  {
    key: "Generation_lag1",
    label: "Prev. Generation",
    unit: "GWh",
    icon: <Zap className="w-4 h-4" />,
    min: 0,
    max: 500,
    step: 0.1,
    placeholder: "0 – 500",
    description: "Previous month's hydropower output",
  },
];

interface ForecastFormProps {
  onSubmit: (input: ForecastInput) => void;
  isLoading: boolean;
}

export default function ForecastForm({ onSubmit, isLoading }: ForecastFormProps) {
  const [values, setValues] = useState<ForecastInput>({ ...FORECAST_DEFAULTS });
  const [errors, setErrors] = useState<Partial<Record<keyof ForecastInput, string>>>({});

  function applyPreset(preset: (typeof PRESETS)[0]) {
    setValues(preset.values);
    setErrors({});
  }

  function handleChange(key: keyof ForecastInput, raw: string) {
    const num = parseFloat(raw);
    setValues((prev) => ({ ...prev, [key]: isNaN(num) ? 0 : num }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate(): boolean {
    const e: Partial<Record<keyof ForecastInput, string>> = {};
    if (values.Rainfall_Chapcha_mm < 0 || values.Rainfall_Chapcha_mm > 2000)
      e.Rainfall_Chapcha_mm = "Must be 0 – 2000 mm";
    if (values.Rainfall_Chukha_mm < 0 || values.Rainfall_Chukha_mm > 2000)
      e.Rainfall_Chukha_mm = "Must be 0 – 2000 mm";
    if (values.Riverflow_cumecs < 0 || values.Riverflow_cumecs > 10000)
      e.Riverflow_cumecs = "Must be 0 – 10,000 m³/s";
    if (values.Generation_lag1 < 0 || values.Generation_lag1 > 500)
      e.Generation_lag1 = "Must be 0 – 500 GWh";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (validate()) onSubmit(values);
  }

  const todayMonth = MONTHS.find((m) => m.value === new Date().getMonth() + 1)?.label;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* ── Preset buttons ─────────────────────────────────────────────── */}
      <div>
        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest mb-2.5">
          Load Preset Scenario
        </p>
        <div className="grid grid-cols-3 gap-2">
          {PRESETS.map((preset) => (
            <motion.button
              key={preset.label}
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => applyPreset(preset)}
              className={cn(
                "flex flex-col items-start px-3 py-2.5 rounded-xl border bg-white/[0.02] text-left transition-colors duration-150",
                preset.color
              )}
            >
              <span className="text-xs font-semibold leading-tight">{preset.label}</span>
              <span className="text-[10px] text-slate-500 mt-0.5 leading-tight">{preset.desc}</span>
            </motion.button>
          ))}
        </div>
      </div>

      <div className="h-px bg-white/[0.06]" />

      {/* ── Inputs ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {FIELDS.map((field, i) => (
          <motion.div
            key={field.key}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.25 }}
            className="space-y-1.5"
          >
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
              <span className="text-slate-500">{field.icon}</span>
              {field.label}
              <span className="text-slate-600 font-normal ml-auto">{field.unit}</span>
            </label>
            <input
              type="number"
              min={field.min}
              max={field.max}
              step={field.step}
              value={values[field.key]}
              onChange={(e) => handleChange(field.key, e.target.value)}
              placeholder={field.placeholder}
              className={cn(
                "w-full px-4 py-3 rounded-xl text-sm font-medium text-slate-100",
                "bg-white/[0.04] border transition-colors duration-150 outline-none",
                "placeholder:text-slate-600",
                "focus:bg-white/[0.06] focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20",
                errors[field.key]
                  ? "border-red-500/40 focus:border-red-500/60"
                  : "border-white/[0.08]"
              )}
            />
            {errors[field.key] ? (
              <p className="text-[10px] text-red-400">{errors[field.key]}</p>
            ) : (
              <p className="text-[10px] text-slate-600">{field.description}</p>
            )}
          </motion.div>
        ))}
      </div>

      {/* ── Today's month indicator ────────────────────────────────────── */}
      <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
        <Calendar className="w-4 h-4 text-slate-500 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-slate-400">Forecast Month</p>
          <p className="text-[10px] text-slate-600">Automatically set from today's date</p>
        </div>
        <span className="text-xs font-semibold text-cyan-400 flex-shrink-0">{todayMonth}</span>
      </div>

      {/* ── Submit ─────────────────────────────────────────────────────── */}
      <motion.button
        type="submit"
        disabled={isLoading}
        whileHover={isLoading ? {} : { scale: 1.02 }}
        whileTap={isLoading ? {} : { scale: 0.97 }}
        className={cn(
          "w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl",
          "text-sm font-bold tracking-wide transition-all duration-200",
          isLoading
            ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-white/[0.06]"
            : "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-[0_0_24px_rgba(6,182,212,0.35)] hover:shadow-[0_0_32px_rgba(6,182,212,0.5)]"
        )}
      >
        {isLoading ? (
          <>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
              className="w-4 h-4 rounded-full border-2 border-slate-600 border-t-slate-400"
            />
            Running Model…
          </>
        ) : (
          <>
            <Zap className="w-4 h-4" />
            Run Forecast
          </>
        )}
      </motion.button>

      <div className="flex items-center justify-center gap-4 pt-1">
        {["Random Forest", "11 Features", "Auto-engineered lags"].map((tag) => (
          <span key={tag} className="text-[10px] text-slate-600">{tag}</span>
        ))}
      </div>
    </form>
  );
}
