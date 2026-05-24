"use client";

import { cn } from "@/lib/utils";

interface Props {
  rows: Record<string, unknown>[];
  columns: string[];
}

export default function PreviewTable({ rows, columns }: Props) {
  if (!rows.length) return null;

  return (
    <div>
      <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest mb-2">
        Data Preview ({rows.length} of first rows shown)
      </p>
      <div className="overflow-x-auto rounded-xl border border-white/[0.06]">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-white/[0.06] bg-white/[0.03]">
              <th className="py-2.5 px-3 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-wider w-10">
                #
              </th>
              {columns.map((col) => (
                <th
                  key={col}
                  className="py-2.5 px-3 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-wider font-mono"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={i}
                className={cn(
                  "border-b border-white/[0.03] transition-colors hover:bg-white/[0.02]",
                  i % 2 === 1 && "bg-white/[0.01]"
                )}
              >
                <td className="py-2 px-3 text-slate-600 tabular-nums">{i + 1}</td>
                {columns.map((col) => (
                  <td key={col} className="py-2 px-3 text-slate-300 tabular-nums font-mono">
                    {row[col] !== null && row[col] !== undefined ? String(row[col]) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
