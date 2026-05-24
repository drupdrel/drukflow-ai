"use client";

import { useState, useCallback } from "react";
import { predict } from "@/services/api";
import type { ForecastInput, ForecastResult } from "@/types";

interface UseForecastReturn {
  result: ForecastResult | null;
  isLoading: boolean;
  error: string | null;
  runForecast: (input: ForecastInput) => Promise<void>;
  reset: () => void;
}

export function useForecast(): UseForecastReturn {
  const [result, setResult] = useState<ForecastResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runForecast = useCallback(async (input: ForecastInput) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    const response = await predict(input);

    if (response.data) {
      setResult({
        ...response.data,
        timestamp: new Date().toISOString(),
      });
    } else {
      setError(response.error ?? "Prediction failed. Please try again.");
    }

    setIsLoading(false);
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return { result, isLoading, error, runForecast, reset };
}
