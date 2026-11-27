from fastapi.testclient import TestClient
from datetime import date
from app.main import app

client = TestClient(app)

def get_auth_token(email: str = "admin@civictrack.amc.gov.in", password: str = "Admin@AMC2026!"):
    resp = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert resp.status_code == 200, f"Login failed for {email}: {resp.text}"
    return resp.json()["access_token"]

def test_fuel_api():
    token = get_auth_token()
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Get fuel records
    f_res = client.get("/api/v1/operations/fuel", headers=headers)
    assert f_res.status_code == 200
    records = f_res.json()
    assert len(records) >= 10

    # 2. Add fuel record
    create_res = client.post(
        "/api/v1/operations/fuel",
        json={
            "vehicle_id": records[0]["vehicle_id"],
            "fuel_date": str(date.today()),
            "fuel_type": "Diesel",
            "liters_or_kg": 40.0,
            "cost_inr": 3800.0,
            "odometer_km": 50000.0,
            "receipt_number": "AMC-TEST-99"
        },
        headers=headers
    )
    assert create_res.status_code == 201
    assert create_res.json()["cost_per_unit"] == 95.0

def test_maintenance_api():
    token = get_auth_token()
    headers = {"Authorization": f"Bearer {token}"}

    m_res = client.get("/api/v1/operations/maintenance", headers=headers)
    assert m_res.status_code == 200
    m_records = m_res.json()
    assert len(m_records) >= 5

def test_breakdowns_api():
    token = get_auth_token()
    headers = {"Authorization": f"Bearer {token}"}

    b_res = client.get("/api/v1/operations/breakdowns", headers=headers)
    assert b_res.status_code == 200
    b_records = b_res.json()
    assert len(b_records) >= 3

def test_reports_summary_api():
    token = get_auth_token()
    headers = {"Authorization": f"Bearer {token}"}

    rep_res = client.get("/api/v1/operations/reports/summary", headers=headers)
    assert rep_res.status_code == 200
    rep = rep_res.json()
    assert rep["total_vehicles"] >= 10
    assert rep["total_drivers"] >= 10
    assert rep["total_distance_km"] > 0
    assert rep["total_fuel_liters"] > 0

