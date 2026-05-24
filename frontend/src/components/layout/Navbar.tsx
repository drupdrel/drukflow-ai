"use client";

import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Menu, Bell, Droplets } from "lucide-react";
import { useApiStatus } from "@/hooks/useApiStatus";
import { cn } from "@/lib/utils";

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  "/": { title: "Dashboard", subtitle: "Overview & Live Statistics" },
  "/forecast": { title: "Forecast", subtitle: "Hydropower Generation Prediction" },
  "/analytics": { title: "Analytics", subtitle: "Trends & Seasonal Insights" },
  "/model-performance": { title: "Model Performance", subtitle: "RF · MLR · LSTM Comparison" },
  "/upload": { title: "Data Upload", subtitle: "CSV & Excel Import" },
  "/about": { title: "About", subtitle: "Platform & Forecasting Methodology" },
};

interface NavbarProps {
  onMobileMenuOpen: () => void;
}

export default function Navbar({ onMobileMenuOpen }: NavbarProps) {
  const pathname = usePathname();
  const meta = PAGE_META[pathname] ?? { title: "DrukFlow AI", subtitle: "" };
  const { online, modelLoaded, modelType, checking } = useApiStatus(30_000);

  const now = new Date();
  const dateStr = now.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const statusLabel = checking
    ? "Checking…"
    : online
    ? modelLoaded
      ? `RF Online`
      : "API · No model"
    : "API Offline";

  const statusColor = checking
    ? "bg-yellow-500/10 border-yellow-500/20 text-yellow-400"
    : online
    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
    : "bg-red-500/10 border-red-500/20 text-red-400";

  const dotColor = checking
    ? "bg-yellow-400"
    : online
    ? "bg-emerald-400 shadow-[0_0_4px_rgba(52,211,153,0.8)]"
    : "bg-red-400";

  return (
    <header className="h-16 flex-shrink-0 flex items-center justify-between px-5 border-b border-white/[0.06] bg-[#080d1a]/80 backdrop-blur-xl">
      {/* ── Left ────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMobileMenuOpen}
          className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-white/[0.05] transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="min-w-0"
        >
          <h1 className="text-sm font-semibold text-slate-100 leading-tight truncate">
            {meta.title}
          </h1>
          <p className="text-[11px] text-slate-500 leading-tight truncate">
            {meta.subtitle}
          </p>
        </motion.div>
      </div>

      {/* ── Right ───────────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className="hidden md:block text-xs text-slate-600 pr-1">
          {dateStr}
        </span>

        {/* Bhutan badge */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20">
          <Droplets className="w-3 h-3 text-blue-400" />
          <span className="text-[11px] font-medium text-blue-400">Bhutan</span>
        </div>

        {/* Live backend status */}
        <div
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors duration-500",
            statusColor
          )}
          title={
            online
              ? `Backend online · model: ${modelType}`
              : "Backend offline — run uvicorn app.main:app"
          }
        >
          <span
            className={cn(
              "w-1.5 h-1.5 rounded-full flex-shrink-0 transition-colors duration-500",
              dotColor,
              (checking || online) && "animate-pulse"
            )}
          />
          {statusLabel}
        </div>

        {/* Notification bell */}
        <button
          className="relative p-2 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-cyan-400 rounded-full shadow-[0_0_4px_rgba(6,182,212,0.8)]" />
        </button>
      </div>
    </header>
  );
}
