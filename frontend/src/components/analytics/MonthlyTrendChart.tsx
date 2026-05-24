"use client";

import { useState } from "react";
import {
  ComposedChart, Bar, Line, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { cn } from "@/lib/utils";
import type { MonthlyDataPoint } from "@/services/api";

type Tab = "all" | "generation" | "rainfall" | "riverflow";

const TABS: { id: Tab; label: string; color: string }[] = [
  { id: "all",        label: "All Metrics", color: "text-slate-300"  },
  { id: "generation", label: "Generation",  color: "text-emerald-400" },
  { id: "rainfall",   label: "Rainfall",    color: "text-cyan-400"   },
  { id: "riverflow",  label: "Riverflow",   color: "text-blue-400"   },
];

function CustomTooltip({ active, payload, label }: {
  active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string;
}) {
  if (!active || !payload?.length) return null;
  const units: Record<string, string> = { generation: "GWh", rainfall: "mm", riverflow: "m³/s" };
  return (
    <div className="bg-slate-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs shadow-xl space-y-1.5 min-w-[140px]">
      <p className="font-semibold text-slate-200 border-b border-white/10 pb-1.5 mb-1.5">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex justify-between gap-4">
          <span style={{ color: p.color }} className="font-medium capitalize">{p.name}</span>
          <span className="text-slate-200 font-semibold tabular-nums">
            {p.value} {units[p.name] ?? ""}
          </span>
        </div>
      ))}
    </div>
  );
}

interface Props { data: MonthlyDataPoint[] }

export default function MonthlyTrendChart({ data }: Props) {
  const [tab, setTab] = useState<Tab>("all");

  return (
    <div className="space-y-4">
      {/* Tab strip */}
      <div className="flex gap-1 p-1 rounded-xl bg-white/[0.03] border border-white/[0.06] w-fit">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150",
              tab === t.id
                ? "bg-white/[0.08] " + t.color
                : "text-slate-500 hover:text-slate-300"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={280}>
        <ComposedChart data={data} margin={{ top: 4, right: 16, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="gen-area-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#10b981" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0}    />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.04)" />
          <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: "#475569" }} axisLine={false} tickLine={false} width={36} />
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          <Tooltip content={(props: any) => <CustomTooltip {...props} />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
          <Legend wrapperStyle={{ fontSize: 11, color: "#64748b", paddingTop: 8 }} />

          {(tab === "all" || tab === "rainfall") && (
            <Bar dataKey="rainfall" name="rainfall" fill="#06b6d4" fillOpacity={0.65} radius={[3,3,0,0]} maxBarSize={22} />
          )}
          {(tab === "all" || tab === "riverflow") && (
            <Bar dataKey="riverflow" name="riverflow" fill="#3b82f6" fillOpacity={0.55} radius={[3,3,0,0]} maxBarSize={22} />
          )}
          {(tab === "all" || tab === "generation") && (
            <Area dataKey="generation" name="generation" stroke="#10b981" strokeWidth={2.5}
              fill="url(#gen-area-grad)" dot={false} activeDot={{ r: 4, fill: "#10b981", strokeWidth: 0 }} />
          )}
          {tab === "generation" && (
            <Line dataKey="generation" name="generation" stroke="#10b981" strokeWidth={2.5}
              dot={{ r: 3, fill: "#10b981" }} activeDot={{ r: 5 }} />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
