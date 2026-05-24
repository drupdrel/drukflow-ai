"use client";

import { useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload, FileSpreadsheet, CheckCircle2,
  AlertTriangle, X, Download, CloudUpload,
} from "lucide-react";
import { useUpload } from "@/hooks/useUpload";
import { cn } from "@/lib/utils";
import { ACCEPTED_FILE_TYPES, MAX_FILE_SIZE_MB } from "@/constants";
import { formatFileSize } from "@/utils";
import PreviewTable from "./PreviewTable";

// ─── Template CSV users can download to see the expected format ────────────────
const TEMPLATE_CSV = `rainfall,riverflow,month,generation_lag1,generation
15,180,1,58,45
22,162,2,45,42
52,224,3,42,56
88,315,4,56,74
158,455,5,74,97
285,682,6,97,130
378,925,7,130,167
362,985,8,167,186
218,848,9,186,171
92,618,10,171,147
32,348,11,147,94
16,228,12,94,58`;

function downloadTemplate() {
  const blob = new Blob([TEMPLATE_CSV], { type: "text/csv" });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href     = url;
  a.download = "drukflow_template.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export default function UploadPanel() {
  const { result, isUploading, error, upload, reset } = useUpload();
  const inputRef   = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFile = useCallback(
    (file: File) => {
      setSelectedFile(file);
      upload(file);
    },
    [upload]
  );

  const onDragOver  = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true);  };
  const onDragLeave = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); };
  const onDrop      = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  };

  const handleReset = () => {
    reset();
    setSelectedFile(null);
  };

  return (
    <div className="space-y-5">
      <AnimatePresence mode="wait">
        {/* ── Success state ─────────────────────────────────────────────── */}
        {result?.success ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {/* Success banner */}
            <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-emerald-300">
                    File uploaded successfully
                  </p>
                  <p className="text-xs text-emerald-500 mt-0.5">
                    {result.fileName} · {result.rowCount?.toLocaleString()} rows ·{" "}
                    {result.columns?.length} columns
                    {selectedFile && ` · ${formatFileSize(selectedFile.size)}`}
                  </p>
                </div>
              </div>
              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-emerald-400 hover:bg-emerald-500/10 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                Clear
              </button>
            </div>

            {/* Column chips */}
            {result.columns && (
              <div>
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest mb-2">
                  Detected Columns ({result.columns.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {result.columns.map((col) => (
                    <span
                      key={col}
                      className="text-xs px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-slate-300 font-mono"
                    >
                      {col}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Preview table */}
            {result.preview && result.columns && (
              <PreviewTable rows={result.preview} columns={result.columns} />
            )}
          </motion.div>
        ) : (
          /* ── Upload zone ──────────────────────────────────────────────── */
          <motion.div
            key="upload"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onClick={() => !isUploading && inputRef.current?.click()}
              animate={{
                borderColor: isDragging ? "rgba(6,182,212,0.5)" : "rgba(255,255,255,0.08)",
                backgroundColor: isDragging ? "rgba(6,182,212,0.04)" : "rgba(255,255,255,0.01)",
              }}
              transition={{ duration: 0.15 }}
              className={cn(
                "relative rounded-2xl border-2 border-dashed p-12 flex flex-col items-center justify-center gap-5 text-center transition-colors",
                isUploading ? "cursor-wait" : "cursor-pointer"
              )}
            >
              {/* Animated icon */}
              <motion.div
                animate={isDragging ? { scale: 1.15, y: -4 } : { scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className={cn(
                  "w-20 h-20 rounded-2xl flex items-center justify-center border transition-colors duration-200",
                  isDragging
                    ? "bg-cyan-500/15 border-cyan-500/40"
                    : "bg-white/[0.03] border-white/[0.08]"
                )}
              >
                {isUploading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-9 h-9 rounded-full border-2 border-cyan-500/20 border-t-cyan-400"
                  />
                ) : (
                  <CloudUpload
                    className={cn(
                      "w-9 h-9 transition-colors duration-200",
                      isDragging ? "text-cyan-400" : "text-slate-500"
                    )}
                  />
                )}
              </motion.div>

              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-slate-200">
                  {isUploading
                    ? "Uploading & parsing file…"
                    : isDragging
                    ? "Drop your file here"
                    : "Drag & drop your data file"}
                </p>
                {!isUploading && (
                  <p className="text-xs text-slate-500">
                    or{" "}
                    <span className="text-cyan-400 underline underline-offset-2">
                      browse to select
                    </span>
                  </p>
                )}
              </div>

              {!isUploading && (
                <div className="flex flex-wrap justify-center gap-2">
                  {ACCEPTED_FILE_TYPES.map((ext) => (
                    <span
                      key={ext}
                      className="text-[10px] px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-slate-500 font-mono uppercase"
                    >
                      {ext}
                    </span>
                  ))}
                  <span className="text-[10px] px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-slate-500">
                    Max {MAX_FILE_SIZE_MB} MB
                  </span>
                </div>
              )}

              <input
                ref={inputRef}
                type="file"
                accept={ACCEPTED_FILE_TYPES.join(",")}
                className="hidden"
                onChange={onFileChange}
                disabled={isUploading}
              />
            </motion.div>

            {/* Error alert */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-start gap-3 p-4 mt-4 rounded-xl bg-red-500/10 border border-red-500/25"
                >
                  <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-red-300 flex-1 leading-relaxed">{error}</p>
                  <button onClick={handleReset} className="text-red-400 hover:text-red-300 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Template download ────────────────────────────────────────────── */}
      {!result?.success && (
        <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/[0.06]">
          <div className="flex items-center gap-3">
            <FileSpreadsheet className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold text-slate-300">Download template</p>
              <p className="text-[10px] text-slate-500">
                CSV with correct column names: rainfall, riverflow, month, generation_lag1, generation
              </p>
            </div>
          </div>
          <button
            onClick={downloadTemplate}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-medium hover:bg-cyan-500/15 transition-colors flex-shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Template
          </button>
        </div>
      )}
    </div>
  );
}
