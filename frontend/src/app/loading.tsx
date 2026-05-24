import { Droplets } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
      <div className="flex flex-col items-center gap-5">
        {/* Pulsing logo */}
        <div className="relative">
          <div className="absolute inset-0 rounded-2xl bg-cyan-400/20 blur-xl animate-pulse" />
          <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.4)]">
            <Droplets className="w-7 h-7 text-white" />
          </div>
        </div>

        {/* Spinner ring */}
        <div className="w-8 h-8 rounded-full border-2 border-white/[0.06] border-t-cyan-400 animate-spin" />

        <div className="text-center space-y-1">
          <p className="text-sm font-semibold text-slate-300">Loading…</p>
          <p className="text-xs text-slate-600">DrukFlow AI</p>
        </div>
      </div>
    </div>
  );
}
