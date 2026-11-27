import pytest
from datetime import date, time
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def get_auth_token(email: str = "admin@civictrack.amc.gov.in", password: str = "Admin@AMC2026!"):
    resp = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": password},
    )
    assert resp.status_code == 200, f"Login failed for {email}: {resp.text}"
    return resp.json()["access_token"]


def test_vehicles_api():
    token = get_auth_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    # 1. List vehicles
    res = client.get("/api/v1/vehicles/", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)
    assert len(data) >= 1

    # 2. Create vehicle
    reg_no = "GJ-23-TEST-9999"
    create_res = client.post(
        "/api/v1/vehicles/",
        json={
            "registration_number": reg_no,
            "vehicle_type": "Compactor",
            "make_model": "Test Model BS6",
            "fuel_type": "CNG",
            "capacity": "5.0 Ton",
            "status": "available"
        },
        headers=headers
    )
    assert create_res.status_code in [201, 400]
    if create_res.status_code == 201:
        v_id = create_res.json()["id"]
        # Update vehicle
        up_res = client.put(f"/api/v1/vehicles/{v_id}", json={"status": "maintenance"}, headers=headers)
        assert up_res.status_code == 200
        assert up_res.json()["status"] == "maintenance"
        # Delete vehicle
        del_res = client.delete(f"/api/v1/vehicles/{v_id}", headers=headers)
        assert del_res.status_code == 204


def test_wards_and_service_points_api():
    token = get_auth_token()
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Get wards
    w_res = client.get("/api/v1/wards/", headers=headers)
    assert w_res.status_code == 200
    wards = w_res.json()
    assert len(wards) >= 1

    # 2. Get service points
    sp_res = client.get("/api/v1/wards/service-points", headers=headers)
    assert sp_res.status_code == 200
    points = sp_res.json()
    assert len(points) >= 1


def test_routes_and_trips_api():
    token = get_auth_token()
    headers = {"Authorization": f"Bearer {token}"}

    # 1. List routes
    r_res = client.get("/api/v1/routes/", headers=headers)
    assert r_res.status_code == 200
    routes = r_res.json()
    assert len(routes) >= 1

    # 2. List duty assignments
    a_res = client.get("/api/v1/routes/assignments", headers=headers)
    assert a_res.status_code == 200
    assignments = a_res.json()
    assert len(assignments) >= 1

    # 3. List trips
    t_res = client.get("/api/v1/trips/", headers=headers)
    assert t_res.status_code == 200
    trips = t_res.json()
    assert isinstance(trips, list)


def test_gps_and_alerts_api():
    token = get_auth_token()
    headers = {"Authorization": f"Bearer {token}"}

    # 1. Get latest vehicle positions
    pos_res = client.get("/api/v1/gps/latest", headers=headers)
    assert pos_res.status_code == 200

    # 2. Get alerts
    alt_res = client.get("/api/v1/alerts/", headers=headers)
    assert alt_res.status_code == 200
