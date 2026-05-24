"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  label?: string;
  className?: string;
}

const SIZES = {
  sm: "w-5 h-5 border-[1.5px]",
  md: "w-9 h-9 border-2",
  lg: "w-14 h-14 border-[3px]",
};

export default function LoadingSpinner({
  size = "md",
  label,
  className,
}: LoadingSpinnerProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3", className)}>
      <div className="relative">
        {/* Outer glow ring */}
        <div
          className={cn(
            SIZES[size],
            "rounded-full border-cyan-500/10 border absolute inset-0"
          )}
        />
        {/* Spinning arc */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
          className={cn(
            SIZES[size],
            "rounded-full border-transparent border-t-cyan-400 border-r-cyan-400/40"
          )}
        />
      </div>

      {label && (
        <motion.p
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.6, repeat: Infinity }}
          className="text-xs text-slate-500"
        >
          {label}
        </motion.p>
      )}
    </div>
  );
}
