"""Smoke and unit tests for the DrukFlow AI API."""

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

VALID_PAYLOAD = {
    "rainfall": 120.0,
    "riverflow": 540.0,
    "month": 6,
    "generation_lag1": 118.0,
}

# ── Health ────────────────────────────────────────────────────────────────────


def test_health_returns_ok():
    r = client.get("/health")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "ok"
    assert "model" in body
    assert "timestamp" in body


def test_root_returns_message():
    r = client.get("/")
    assert r.status_code == 200
    assert "DrukFlow" in r.json()["message"]


# ── Forecast ──────────────────────────────────────────────────────────────────


def test_predict_valid_payload():
    r = client.post("/predict", json=VALID_PAYLOAD)
    assert r.status_code == 200
    body = r.json()
    assert "prediction" in body
    assert isinstance(body["prediction"], float)
    assert body["prediction"] >= 0
    assert "model_used" in body


def test_predict_all_months():
    """Ensure prediction succeeds for every month."""
    for month in range(1, 13):
        payload = {**VALID_PAYLOAD, "month": month}
        r = client.post("/predict", json=payload)
        assert r.status_code == 200, f"Failed for month {month}"
        assert r.json()["prediction"] >= 0


def test_predict_monsoon_higher_than_winter():
    """Monsoon month should predict higher than dry-season month."""
    monsoon = client.post("/predict", json={**VALID_PAYLOAD, "month": 8, "rainfall": 360, "riverflow": 980}).json()
    winter = client.post("/predict", json={**VALID_PAYLOAD, "month": 1, "rainfall": 15, "riverflow": 180}).json()
    assert monsoon["prediction"] > winter["prediction"]


def test_predict_invalid_month_422():
    r = client.post("/predict", json={**VALID_PAYLOAD, "month": 13})
    assert r.status_code == 422


def test_predict_negative_rainfall_422():
    r = client.post("/predict", json={**VALID_PAYLOAD, "rainfall": -10})
    assert r.status_code == 422


def test_predict_rainfall_too_high_422():
    r = client.post("/predict", json={**VALID_PAYLOAD, "rainfall": 2500})
    assert r.status_code == 422


def test_predict_missing_field_422():
    payload = {k: v for k, v in VALID_PAYLOAD.items() if k != "riverflow"}
    r = client.post("/predict", json=payload)
    assert r.status_code == 422


def test_predict_zero_inputs():
    """Zero inputs should still return a non-negative prediction."""
    r = client.post(
        "/predict",
        json={"rainfall": 0, "riverflow": 0, "month": 1, "generation_lag1": 0},
    )
    assert r.status_code == 200
    assert r.json()["prediction"] >= 0


# ── Upload ────────────────────────────────────────────────────────────────────


def test_upload_csv():
    csv_content = b"rainfall,riverflow,month,generation_lag1,generation\n120,540,6,118,132\n280,680,7,130,167"
    r = client.post(
        "/upload",
        files={"file": ("test.csv", csv_content, "text/csv")},
    )
    assert r.status_code == 200
    body = r.json()
    assert body["rowCount"] == 2
    assert "rainfall" in body["columns"]
    assert len(body["preview"]) == 2


def test_upload_invalid_extension():
    r = client.post(
        "/upload",
        files={"file": ("data.txt", b"some content", "text/plain")},
    )
    assert r.status_code == 400


def test_upload_empty_csv():
    r = client.post(
        "/upload",
        files={"file": ("empty.csv", b"rainfall,riverflow\n", "text/csv")},
    )
    assert r.status_code == 400
