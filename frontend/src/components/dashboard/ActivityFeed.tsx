"use client";

import { motion } from "framer-motion";
import { Zap, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ActivityItem {
  id: string;
  month: string;
  prediction: number;
  rainfall: number;
  riverflow: number;
  time: string;
  confidence: "high" | "medium" | "low";
}

const CONFIDENCE_STYLES = {
  high: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  medium: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
  low: "text-red-400 bg-red-500/10 border-red-500/20",
};

interface ActivityFeedProps {
  items: ActivityItem[];
}

export default function ActivityFeed({ items }: ActivityFeedProps) {
  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <motion.li
          key={item.id}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 + i * 0.06, duration: 0.25 }}
          className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.04] transition-colors duration-150"
        >
          {/* Icon */}
          <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
          </div>

          {/* Details */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-200">
                {item.prediction} GWh
              </span>
              <span
                className={cn(
                  "text-[10px] font-medium px-1.5 py-0.5 rounded-full border",
                  CONFIDENCE_STYLES[item.confidence]
                )}
              >
                {item.confidence}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5 truncate">
              {item.month} · {item.rainfall}mm · {item.riverflow} m³/s
            </p>
          </div>

          {/* Time */}
          <div className="flex-shrink-0 flex items-center gap-1 text-[10px] text-slate-600">
            <Clock className="w-3 h-3" />
            {item.time}
          </div>
        </motion.li>
      ))}
    </ul>
  );
}
