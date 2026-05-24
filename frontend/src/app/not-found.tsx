"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Droplets, Home, ArrowLeft, Waves } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="max-w-md w-full text-center space-y-8"
      >
        {/* Animated icon */}
        <div className="flex justify-center">
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="relative w-28 h-28 rounded-3xl bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-500/20 flex items-center justify-center"
          >
            <div className="absolute inset-0 rounded-3xl bg-cyan-400/5 blur-xl" />
            <Droplets className="w-12 h-12 text-cyan-400/60 relative z-10" />
          </motion.div>
        </div>

        {/* Error text */}
        <div className="space-y-3">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="text-8xl font-black tabular-nums bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent leading-none"
          >
            404
          </motion.p>
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-xl font-bold text-slate-200"
          >
            Page Not Found
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
            className="text-sm text-slate-500 leading-relaxed"
          >
            This river has run dry. The page you&apos;re looking for doesn&apos;t exist
            or has been moved to a different basin.
          </motion.p>
        </div>

        {/* Decorative data row */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="flex items-center justify-center gap-4 text-[11px] text-slate-600 py-3 px-5 rounded-2xl bg-white/[0.02] border border-white/[0.05]"
        >
          <Waves className="w-3.5 h-3.5 text-slate-700" />
          <span>Riverflow: 0 m³/s</span>
          <span className="w-px h-3 bg-white/[0.08]" />
          <span>Generation: 0 GWh</span>
          <span className="w-px h-3 bg-white/[0.08]" />
          <span>Status: 404</span>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3"
        >
          <Link href="/">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_28px_rgba(6,182,212,0.45)] transition-shadow duration-200"
            >
              <Home className="w-4 h-4" />
              Back to Dashboard
            </motion.button>
          </Link>

          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-slate-400 hover:text-slate-200 text-sm font-medium hover:bg-white/[0.07] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
