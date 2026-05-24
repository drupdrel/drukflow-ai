"use client";

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from "recharts";
import type { AnnualDataPoint } from "@/services/api";

function CustomTooltip({ active, payload, label }: {
  active?: boolean; payload?: { value: number }[]; label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs shadow-xl space-y-1">
      <p className="font-semibold text-slate-300">{label}</p>
      <p className="text-emerald-400 font-bold tabular-nums">{payload[0].value.toLocaleString()} GWh</p>
      <p className="text-slate-500">Annual generation</p>
    </div>
  );
}

interface Props { data: AnnualDataPoint[] }

export default function AnnualAreaChart({ data }: Props) {
  const avg = Math.round(data.reduce((s, d) => s + d.total_generation, 0) / data.length);

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="annual-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#10b981" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#10b981" stopOpacity={0}   />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.04)" />
        <XAxis dataKey="year" tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 10, fill: "#475569" }} axisLine={false} tickLine={false}
               domain={["auto", "auto"]} width={40} tickFormatter={(v) => `${v}`} />
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        <Tooltip content={(props: any) => <CustomTooltip {...props} />} cursor={{ stroke: "rgba(255,255,255,0.06)" }} />
        <ReferenceLine y={avg} stroke="#10b981" strokeDasharray="5 3" strokeOpacity={0.4}
          label={{ value: `Avg ${avg} GWh`, position: "insideTopRight", fontSize: 10, fill: "#10b981", opacity: 0.7 }} />
        <Area type="monotone" dataKey="total_generation" stroke="#10b981" strokeWidth={2}
          fill="url(#annual-grad)" dot={{ r: 4, fill: "#10b981", strokeWidth: 0 }}
          activeDot={{ r: 5, fill: "#10b981" }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
