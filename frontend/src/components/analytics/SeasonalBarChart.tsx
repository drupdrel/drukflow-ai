"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import type { SeasonalDataPoint } from "@/services/api";

function CustomTooltip({ active, payload, label }: {
  active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string;
}) {
  if (!active || !payload?.length) return null;
  const units: Record<string, string> = { "Avg Generation": "GWh", "Avg Rainfall": "mm", "Avg Riverflow": "m³/s" };
  return (
    <div className="bg-slate-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs shadow-xl space-y-1.5 min-w-[160px]">
      <p className="font-semibold text-slate-200 border-b border-white/10 pb-1.5 mb-1.5">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex justify-between gap-4">
          <span style={{ color: p.color }} className="font-medium">{p.name}</span>
          <span className="text-slate-200 font-semibold tabular-nums">
            {p.value} {units[p.name] ?? ""}
          </span>
        </div>
      ))}
    </div>
  );
}

interface Props { data: SeasonalDataPoint[] }

export default function SeasonalBarChart({ data }: Props) {
  const chartData = data.map((d) => ({
    season: d.season,
    "Avg Generation": d.avg_generation,
    "Avg Rainfall":   d.avg_rainfall,
  }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={chartData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }} barCategoryGap="28%">
        <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.04)" />
        <XAxis dataKey="season" tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 10, fill: "#475569" }} axisLine={false} tickLine={false} width={36} />
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        <Tooltip content={(props: any) => <CustomTooltip {...props} />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
        <Legend wrapperStyle={{ fontSize: 11, color: "#64748b", paddingTop: 8 }} />
        <Bar dataKey="Avg Generation" fill="#10b981" fillOpacity={0.8} radius={[4,4,0,0]} />
        <Bar dataKey="Avg Rainfall"   fill="#06b6d4" fillOpacity={0.7} radius={[4,4,0,0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
