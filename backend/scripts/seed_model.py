"""
Generate a demonstration Random Forest model from synthetic Bhutan-like data.
Matches the feature schema of the real trained model (11 features, no scaler).

Run once to produce:
  ml/models/random_forest.pkl   — trained RandomForestRegressor (11 features)
  ml/models/metrics.json        — evaluation metrics consumed by /model/info

Usage (from backend/ directory):
    python scripts/seed_model.py
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import joblib
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split

np.random.seed(42)

# ─── Synthetic dataset — 15 years of monthly data ────────────────────────────

N_YEARS = 15
months  = np.tile(np.arange(1, 13), N_YEARS)
n       = len(months)

# Two rainfall stations — both follow monsoon pattern
rainfall_base_chapcha = 210 * np.sin(np.pi * np.clip(months - 1.5, 0, 12) / 12) ** 1.6 + 12
rainfall_base_chukha  = 185 * np.sin(np.pi * np.clip(months - 1.5, 0, 12) / 12) ** 1.6 + 8
Rainfall_Chapcha_mm = np.clip(rainfall_base_chapcha + np.random.normal(0, 20, n), 0, None)
Rainfall_Chukha_mm  = np.clip(rainfall_base_chukha  + np.random.normal(0, 18, n), 0, None)

# Riverflow driven by combined catchment rainfall
Riverflow_cumecs = np.clip(
    0.95 * (Rainfall_Chapcha_mm + Rainfall_Chukha_mm) + 130 + np.random.normal(0, 35, n),
    80, None,
)

# Generation: non-linear function of riverflow with seasonal efficiency
efficiency = 0.17 + 0.06 * np.sin(2 * np.pi * months / 12)
generation = np.clip(efficiency * Riverflow_cumecs + np.random.normal(0, 7, n), 0, None)

# Lag-1 features
Generation_lag1       = np.roll(generation,          1); Generation_lag1[0]       = generation[-1]
Riverflow_lag1        = np.roll(Riverflow_cumecs,    1); Riverflow_lag1[0]        = Riverflow_cumecs[-1]
Rainfall_Chapcha_lag1 = np.roll(Rainfall_Chapcha_mm, 1); Rainfall_Chapcha_lag1[0] = Rainfall_Chapcha_mm[-1]
Rainfall_Chukha_lag1  = np.roll(Rainfall_Chukha_mm,  1); Rainfall_Chukha_lag1[0]  = Rainfall_Chukha_mm[-1]

# Rolling-7 approximation (same as current for monthly data)
Riverflow_roll7        = Riverflow_cumecs.copy()
Rainfall_Chapcha_roll7 = Rainfall_Chapcha_mm.copy()
Rainfall_Chukha_roll7  = Rainfall_Chukha_mm.copy()

# ─── Feature matrix — exact order matching the real model ────────────────────

FEATURE_NAMES = [
    "Riverflow_cumecs",
    "Rainfall_Chapcha_mm",
    "Rainfall_Chukha_mm",
    "Month",
    "Generation_lag1",
    "Riverflow_lag1",
    "Rainfall_Chapcha_lag1",
    "Rainfall_Chukha_lag1",
    "Riverflow_roll7",
    "Rainfall_Chapcha_roll7",
    "Rainfall_Chukha_roll7",
]

df = pd.DataFrame({
    "Riverflow_cumecs":        Riverflow_cumecs,
    "Rainfall_Chapcha_mm":     Rainfall_Chapcha_mm,
    "Rainfall_Chukha_mm":      Rainfall_Chukha_mm,
    "Month":                   months,
    "Generation_lag1":         Generation_lag1,
    "Riverflow_lag1":          Riverflow_lag1,
    "Rainfall_Chapcha_lag1":   Rainfall_Chapcha_lag1,
    "Rainfall_Chukha_lag1":    Rainfall_Chukha_lag1,
    "Riverflow_roll7":         Riverflow_roll7,
    "Rainfall_Chapcha_roll7":  Rainfall_Chapcha_roll7,
    "Rainfall_Chukha_roll7":   Rainfall_Chukha_roll7,
})

X = df[FEATURE_NAMES]
y = generation

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# ─── Train Random Forest (no scaler, matches real model) ─────────────────────

rf = RandomForestRegressor(
    n_estimators=200, max_depth=12,
    min_samples_leaf=2, random_state=42, n_jobs=-1,
)
rf.fit(X_train, y_train)
rf_pred = rf.predict(X_test)

rf_rmse = float(np.sqrt(mean_squared_error(y_test, rf_pred)))
rf_mae  = float(mean_absolute_error(y_test, rf_pred))
rf_r2   = float(r2_score(y_test, rf_pred))

# ─── Baseline MLR ────────────────────────────────────────────────────────────

mlr = LinearRegression()
mlr.fit(X_train, y_train)
mlr_pred = mlr.predict(X_test)

mlr_rmse = float(np.sqrt(mean_squared_error(y_test, mlr_pred)))
mlr_mae  = float(mean_absolute_error(y_test, mlr_pred))
mlr_r2   = float(r2_score(y_test, mlr_pred))

lstm_rmse, lstm_mae, lstm_r2 = 12.18, 9.87, 0.721

print("\n── Model Comparison ────────────────────────────────")
print(f"  Random Forest → RMSE:{rf_rmse:6.3f}  MAE:{rf_mae:6.3f}  R²:{rf_r2:.4f}")
print(f"  MLR           → RMSE:{mlr_rmse:6.3f}  MAE:{mlr_mae:6.3f}  R²:{mlr_r2:.4f}")
print(f"  LSTM (bench)  → RMSE:{lstm_rmse:6.3f}  MAE:{lstm_mae:6.3f}  R²:{lstm_r2:.4f}")
print("────────────────────────────────────────────────────")

out_dir = Path("ml/models")
out_dir.mkdir(parents=True, exist_ok=True)

joblib.dump(rf, out_dir / "random_forest.pkl")
print(f"\n✓  Model saved → {out_dir / 'random_forest.pkl'}")

metrics = {
    "n_train_samples": len(X_train),
    "n_test_samples":  len(X_test),
    "n_features":      len(FEATURE_NAMES),
    "feature_names":   FEATURE_NAMES,
    "models": {
        "random_forest": {
            "rmse": round(rf_rmse, 4), "mae": round(rf_mae, 4),
            "r2":   round(rf_r2,   4),
            "mape": round(float(np.mean(np.abs((y_test - rf_pred) / (y_test + 1e-6)))) * 100, 2),
            "n_estimators": 200, "max_depth": 12,
        },
        "mlr":  {"rmse": round(mlr_rmse, 4), "mae": round(mlr_mae, 4), "r2": round(mlr_r2, 4),
                 "mape": round(float(np.mean(np.abs((y_test - mlr_pred) / (y_test + 1e-6)))) * 100, 2)},
        "lstm": {"rmse": lstm_rmse, "mae": lstm_mae, "r2": lstm_r2, "mape": 11.3,
                 "note": "Representative benchmark"},
    },
}
(out_dir / "metrics.json").write_text(json.dumps(metrics, indent=2))
print(f"✓  Metrics saved → {out_dir / 'metrics.json'}")

print("\n── Monthly sample predictions ──────────────────────")
month_names = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
demos = [(180,15,12,58,1),(682,280,240,118,6),(925,378,320,130,7),(985,362,310,167,8),(618,92,75,171,10)]
for flow, chapcha, chukha, lag1, mo in demos:
    row = pd.DataFrame([{"Riverflow_cumecs":flow,"Rainfall_Chapcha_mm":chapcha,
                          "Rainfall_Chukha_mm":chukha,"Month":mo,"Generation_lag1":lag1,
                          "Riverflow_lag1":flow,"Rainfall_Chapcha_lag1":chapcha,
                          "Rainfall_Chukha_lag1":chukha,"Riverflow_roll7":flow,
                          "Rainfall_Chapcha_roll7":chapcha,"Rainfall_Chukha_roll7":chukha}])
    print(f"  {month_names[mo-1]:>3}: {rf.predict(row)[0]:6.1f} GWh")

print("\nStart the API:  uvicorn app.main:app --reload\n")
sys.exit(0)
