"""
Training script — run with real hydrological data to regenerate random_forest.pkl.

Usage (from backend/ directory):
    python -m ml.training.train_rf --data data/raw/hydropower.csv

Expected CSV columns (all required):
    Riverflow_cumecs, Rainfall_Chapcha_mm, Rainfall_Chukha_mm, Generation_lag1,
    Riverflow_lag1, Rainfall_Chapcha_lag1, Rainfall_Chukha_lag1,
    Riverflow_roll7, Rainfall_Chapcha_roll7, Rainfall_Chukha_roll7,
    Year, Month, Day, Quarter,
    Generation  ← target column

If your CSV only has the four raw inputs plus the target, generate the
engineered columns first with scripts/preprocess.py (or add them in Excel).
"""

import argparse
import json
from pathlib import Path

import numpy as np
import pandas as pd
import joblib
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score

# Exact feature order — must match app/services/model_service.py FEATURE_NAMES
FEATURE_COLS = [
    "Riverflow_cumecs",
    "Rainfall_Chapcha_mm",
    "Rainfall_Chukha_mm",
    "Generation_lag1",
    "Riverflow_lag1",
    "Rainfall_Chapcha_lag1",
    "Rainfall_Chukha_lag1",
    "Riverflow_roll7",
    "Rainfall_Chapcha_roll7",
    "Rainfall_Chukha_roll7",
    "Year",
    "Month",
    "Day",
    "Quarter",
]
TARGET_COL = "Generation"


def train(data_path: str) -> None:
    df = pd.read_csv(data_path)

    missing = [c for c in FEATURE_COLS + [TARGET_COL] if c not in df.columns]
    if missing:
        raise ValueError(f"CSV is missing columns: {missing}")

    X = df[FEATURE_COLS]
    y = df[TARGET_COL]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    pipeline = Pipeline([
        ("scaler", StandardScaler()),
        ("rf", RandomForestRegressor(
            n_estimators=200, max_depth=12,
            min_samples_leaf=2, random_state=42, n_jobs=-1,
        )),
    ])

    pipeline.fit(X_train, y_train)
    y_pred = pipeline.predict(X_test)

    rmse = float(np.sqrt(mean_squared_error(y_test, y_pred)))
    mae  = float(mean_absolute_error(y_test, y_pred))
    r2   = float(r2_score(y_test, y_pred))
    mape = float(np.mean(np.abs((y_test - y_pred) / (y_test + 1e-6))) * 100)

    print(f"RMSE: {rmse:.4f}  MAE: {mae:.4f}  R²: {r2:.4f}  MAPE: {mape:.2f}%")

    out_dir = Path("ml/models")
    out_dir.mkdir(parents=True, exist_ok=True)

    joblib.dump(pipeline, out_dir / "random_forest.pkl")
    print(f"Model saved → {out_dir / 'random_forest.pkl'}")

    metrics = {
        "n_train_samples": len(X_train),
        "n_test_samples":  len(X_test),
        "n_features":      len(FEATURE_COLS),
        "feature_names":   FEATURE_COLS,
        "models": {
            "random_forest": {
                "rmse": round(rmse, 4),
                "mae":  round(mae,  4),
                "r2":   round(r2,   4),
                "mape": round(mape, 2),
                "n_estimators": 200,
                "max_depth": 12,
            }
        },
    }
    (out_dir / "metrics.json").write_text(json.dumps(metrics, indent=2))
    print(f"Metrics saved → {out_dir / 'metrics.json'}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", required=True, help="Path to training CSV")
    args = parser.parse_args()
    train(args.data)
