"use client";

import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

type ColorKey = "cyan" | "blue" | "emerald" | "violet" | "amber";

const COLORS: Record<
  ColorKey,
  { gradient: string; border: string; icon: string; glow: string }
> = {
  cyan: {
    gradient: "from-cyan-500/15 to-cyan-600/[0.03]",
    border: "border-cyan-500/20",
    icon: "bg-cyan-500/15 text-cyan-400 border border-cyan-500/25",
    glow: "hover:shadow-[0_8px_32px_rgba(6,182,212,0.12)]",
  },
  blue: {
    gradient: "from-blue-500/15 to-blue-600/[0.03]",
    border: "border-blue-500/20",
    icon: "bg-blue-500/15 text-blue-400 border border-blue-500/25",
    glow: "hover:shadow-[0_8px_32px_rgba(59,130,246,0.12)]",
  },
  emerald: {
    gradient: "from-emerald-500/15 to-emerald-600/[0.03]",
    border: "border-emerald-500/20",
    icon: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25",
    glow: "hover:shadow-[0_8px_32px_rgba(16,185,129,0.12)]",
  },
  violet: {
    gradient: "from-violet-500/15 to-violet-600/[0.03]",
    border: "border-violet-500/20",
    icon: "bg-violet-500/15 text-violet-400 border border-violet-500/25",
    glow: "hover:shadow-[0_8px_32px_rgba(139,92,246,0.12)]",
  },
  amber: {
    gradient: "from-amber-500/15 to-amber-600/[0.03]",
    border: "border-amber-500/20",
    icon: "bg-amber-500/15 text-amber-400 border border-amber-500/25",
    glow: "hover:shadow-[0_8px_32px_rgba(245,158,11,0.12)]",
  },
};

export interface StatCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: React.ReactNode;
  color?: ColorKey;
  trend?: { value: number; label?: string };
  description?: string;
  index?: number;
}

export default function StatCard({
  title,
  value,
  unit,
  icon,
  color = "cyan",
  trend,
  description,
  index = 0,
}: StatCardProps) {
  const c = COLORS[color];
  const positive = trend && trend.value > 0;
  const neutral = trend && trend.value === 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, delay: index * 0.08, ease: "easeOut" }}
      whileHover={{ y: -3, transition: { duration: 0.15 } }}
      className={cn(
        "relative rounded-2xl border p-5 overflow-hidden cursor-default transition-shadow duration-300",
        "bg-gradient-to-br backdrop-blur-sm",
        c.gradient,
        c.border,
        c.glow
      )}
    >
      {/* Top shimmer line */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest mb-3">
            {title}
          </p>

          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-[2rem] font-bold text-slate-100 leading-none tabular-nums">
              {value}
            </span>
            {unit && (
              <span className="text-sm font-medium text-slate-400 mb-0.5">
                {unit}
              </span>
            )}
          </div>

          {trend !== undefined && (
            <div className="flex items-center gap-1 mt-3">
              {neutral ? (
                <Minus className="w-3.5 h-3.5 text-slate-500" />
              ) : positive ? (
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5 text-red-400" />
              )}
              <span
                className={cn(
                  "text-xs font-semibold",
                  neutral
                    ? "text-slate-500"
                    : positive
                    ? "text-emerald-400"
                    : "text-red-400"
                )}
              >
                {positive ? "+" : ""}
                {trend.value}%
              </span>
              {trend.label && (
                <span className="text-xs text-slate-600 ml-0.5">
                  {trend.label}
                </span>
              )}
            </div>
          )}

          {description && (
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              {description}
            </p>
          )}
        </div>

        <div
          className={cn(
            "flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center",
            c.icon
          )}
        >
          <div className="w-5 h-5">{icon}</div>
        </div>
      </div>
    </motion.div>
  );
}
