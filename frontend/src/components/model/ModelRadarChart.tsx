"use client";

import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, Legend, ResponsiveContainer, Tooltip,
} from "recharts";
import type { ModelInfoResponse } from "@/services/api";

// Convert raw metrics into 0–100 "performance scores"
// where 100 = best possible for each dimension
function buildRadarData(metrics: ModelInfoResponse["metrics"]) {
  const maxRmse = Math.max(metrics.random_forest.rmse, metrics.mlr.rmse, metrics.lstm.rmse);
  const maxMae  = Math.max(metrics.random_forest.mae,  metrics.mlr.mae,  metrics.lstm.mae);
  const maxMape = Math.max(metrics.random_forest.mape ?? 9.4, metrics.mlr.mape ?? 8.1, metrics.lstm.mape ?? 11.3);

  const score = (m: typeof metrics.random_forest) => [
    { metric: "R² Accuracy", rf: Math.round(m.r2 * 100) },
    { metric: "RMSE Score",  rf: Math.round((1 - m.rmse / maxRmse) * 100) },
    { metric: "MAE Score",   rf: Math.round((1 - m.mae  / maxMae)  * 100) },
    { metric: "MAPE Score",  rf: Math.round((1 - (m.mape ?? 9.4) / maxMape) * 100) },
    { metric: "Reliability", rf: m.note ? 70 : 90 },
  ];

  const rfScores  = score(metrics.random_forest);
  const mlrScores = score(metrics.mlr);
  const lstmScores= score(metrics.lstm);

  return rfScores.map((d, i) => ({
    metric: d.metric,
    "Random Forest": d.rf,
    "MLR":           mlrScores[i].rf,
    "LSTM":          lstmScores[i].rf,
  }));
}

interface Props { metrics: ModelInfoResponse["metrics"] }

export default function ModelRadarChart({ metrics }: Props) {
  const data = buildRadarData(metrics);

  return (
    <ResponsiveContainer width="100%" height={280}>
      <RadarChart data={data} margin={{ top: 8, right: 32, bottom: 8, left: 32 }}>
        <PolarGrid stroke="rgba(255,255,255,0.06)" />
        <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: "#64748b" }} />
        <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 9, fill: "#374151" }} tickCount={4} />
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        <Tooltip formatter={(value: any) => [`${value}%`, ""]}
          contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, fontSize: 11 }}
          labelStyle={{ color: "#e2e8f0", fontWeight: 600 }} />
        <Radar name="Random Forest" dataKey="Random Forest" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} strokeWidth={2} />
        <Radar name="MLR"           dataKey="MLR"           stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.12} strokeWidth={1.5} strokeDasharray="4 2" />
        <Radar name="LSTM"          dataKey="LSTM"          stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.12} strokeWidth={1.5} strokeDasharray="4 2" />
        <Legend wrapperStyle={{ fontSize: 11, color: "#64748b", paddingTop: 8 }} />
      </RadarChart>
    </ResponsiveContainer>
  );
}
