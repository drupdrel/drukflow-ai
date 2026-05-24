"use client";

import { useState, useCallback } from "react";
import { uploadFile } from "@/services/api";
import type { UploadResult } from "@/types";
import { MAX_FILE_SIZE_MB, ACCEPTED_FILE_TYPES } from "@/constants";

interface UseUploadReturn {
  result: UploadResult | null;
  isUploading: boolean;
  error: string | null;
  upload: (file: File) => Promise<void>;
  reset: () => void;
}

export function useUpload(): UseUploadReturn {
  const [result, setResult] = useState<UploadResult | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = useCallback(async (file: File) => {
    const ext = "." + file.name.split(".").pop()?.toLowerCase();
    if (!ACCEPTED_FILE_TYPES.includes(ext)) {
      setError(`Unsupported file type. Accepted: ${ACCEPTED_FILE_TYPES.join(", ")}`);
      return;
    }

    const sizeMB = file.size / (1024 * 1024);
    if (sizeMB > MAX_FILE_SIZE_MB) {
      setError(`File too large. Maximum size is ${MAX_FILE_SIZE_MB} MB.`);
      return;
    }

    setIsUploading(true);
    setError(null);
    setResult(null);

    const response = await uploadFile(file);

    if (response.data) {
      setResult({
        success: true,
        rowCount: response.data.rowCount,
        columns: response.data.columns,
        preview: response.data.preview as Record<string, unknown>[],
        fileName: file.name,
      });
    } else {
      setError(response.error ?? "Upload failed.");
    }

    setIsUploading(false);
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
    setIsUploading(false);
  }, []);

  return { result, isUploading, error, upload, reset };
}
