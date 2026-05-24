"use client";

import { useState, useEffect } from "react";
import { fetchModelInfo, type ModelInfoResponse } from "@/services/api";

const FALLBACK: ModelInfoResponse = {
  status: "fallback",
  model_type: "random_forest",
  metadata: { name: "Random Forest Regressor", version: "1.0.0", framework: "scikit-learn", n_train_samples: 144, n_test_samples: 36, n_features: 7 },
  feature_names: ["rainfall", "riverflow", "month", "generation_lag1", "month_sin", "month_cos", "rf_flow_interaction"],
  hyperparameters: { n_estimators: 200, max_depth: 12, min_samples_leaf: 2, scaling: "StandardScaler" },
  metrics: {
    random_forest: { rmse: 10.943, mae: 8.919, r2: 0.7683, mape: 9.4  },
    mlr:           { rmse: 8.767,  mae: 7.290,  r2: 0.8513, mape: 8.1  },
    lstm:          { rmse: 12.18,  mae: 9.87,   r2: 0.721,  mape: 11.3, note: "Representative benchmark" },
  },
};

interface UseModelInfoReturn {
  info: ModelInfoResponse;
  isLoading: boolean;
  isOffline: boolean;
}

export function useModelInfo(): UseModelInfoReturn {
  const [info, setInfo] = useState<ModelInfoResponse>(FALLBACK);
  const [isLoading, setIsLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    fetchModelInfo().then((res) => {
      if (res.data) {
        setInfo(res.data);
        setIsOffline(false);
      } else {
        setIsOffline(true);
      }
      setIsLoading(false);
    });
  }, []);

  return { info, isLoading, isOffline };
}
