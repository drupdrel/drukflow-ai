"use client";

import { useState, useEffect, useCallback } from "react";
import { healthCheck, type HealthResponse } from "@/services/api";

interface ApiStatus {
  online: boolean;
  modelLoaded: boolean;
  modelType: string;
  checking: boolean;
  lastChecked: Date | null;
}

export function useApiStatus(pollIntervalMs = 30_000): ApiStatus & { recheck: () => void } {
  const [status, setStatus] = useState<ApiStatus>({
    online: false,
    modelLoaded: false,
    modelType: "unknown",
    checking: true,
    lastChecked: null,
  });

  const check = useCallback(async () => {
    setStatus((s) => ({ ...s, checking: true }));
    const res = await healthCheck();
    if (res.data) {
      const h = res.data as HealthResponse;
      setStatus({
        online: h.status === "ok",
        modelLoaded: h.model.loaded,
        modelType: h.model.type,
        checking: false,
        lastChecked: new Date(),
      });
    } else {
      setStatus((s) => ({
        ...s,
        online: false,
        modelLoaded: false,
        checking: false,
        lastChecked: new Date(),
      }));
    }
  }, []);

  useEffect(() => {
    check();
    const interval = setInterval(check, pollIntervalMs);
    return () => clearInterval(interval);
  }, [check, pollIntervalMs]);

  return { ...status, recheck: check };
}
