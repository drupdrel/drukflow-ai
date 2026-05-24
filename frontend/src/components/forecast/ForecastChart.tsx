"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
  ResponsiveContainer,
} from "recharts";

// Historical monthly average generation (GWh) — Bhutan baseline data
const MONTHLY_AVG = [
  { month: "Jan", avg: 45 },
  { month: "Feb", avg: 42 },
  { month: "Mar", avg: 56 },
  { month: "Apr", avg: 74 },
  { month: "May", avg: 97 },
  { month: "Jun", avg: 130 },
  { month: "Jul", avg: 167 },
  { month: "Aug", avg: 186 },
  { month: "Sep", avg: 171 },
  { month: "Oct", avg: 147 },
  { month: "Nov", avg: 94 },
  { month: "Dec", avg: 58 },
];

interface ForecastChartProps {
  prediction: number;
  selectedMonth: number; // 1-12
}

function CustomTooltip({
  active,
  payload,
  label,
  prediction,
  selectedMonth,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
  prediction: number;
  selectedMonth: number;
}) {
  if (!active || !payload?.length) return null;
  const monthIndex = MONTHLY_AVG.findIndex((m) => m.month === label);
  const isSelected = monthIndex === selectedMonth - 1;

  return (
    <div className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2.5 text-xs shadow-xl space-y-1">
      <p className="font-semibold text-slate-200">{label}</p>
      <p className="text-slate-400">
        Avg:{" "}
        <span className="text-slate-200 font-medium">{payload[0].value} GWh</span>
      </p>
      {isSelected && (
        <p className="text-cyan-400">
          Predicted:{" "}
          <span className="font-bold">{prediction.toFixed(1)} GWh</span>
        </p>
      )}
    </div>
  );
}

export default function ForecastChart({
  prediction,
  selectedMonth,
}: ForecastChartProps) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart
        data={MONTHLY_AVG}
        margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
        barCategoryGap="30%"
      >
        <CartesianGrid
          vertical={false}
          stroke="rgba(255,255,255,0.04)"
          strokeDasharray="0"
        />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 10, fill: "#475569" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 10, fill: "#475569" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `${v}`}
        />
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        <Tooltip content={(props: any) => (
          <CustomTooltip {...props} prediction={prediction} selectedMonth={selectedMonth} />
        )} cursor={{ fill: "rgba(255,255,255,0.03)" }} />

        {/* Prediction reference line */}
        <ReferenceLine
          y={prediction}
          stroke="#06b6d4"
          strokeDasharray="5 3"
          strokeWidth={1.5}
          label={{
            value: `${prediction.toFixed(1)} GWh`,
            position: "insideTopRight",
            fontSize: 10,
            fill: "#06b6d4",
          }}
        />

        <Bar dataKey="avg" radius={[5, 5, 0, 0]} maxBarSize={32}>
          {MONTHLY_AVG.map((_, index) => (
            <Cell
              key={index}
              fill={
                index === selectedMonth - 1
                  ? "#06b6d4"
                  : "rgba(30, 58, 95, 0.8)"
              }
              fillOpacity={index === selectedMonth - 1 ? 1 : 0.7}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
