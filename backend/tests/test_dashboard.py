def test_dashboard_stats(client):
    """
    Verifies Section 7 summary statistics requirement:
    1. Total vehicles
    2. Active vehicles
    3. Available vehicles
    4. Vehicles under maintenance
    5. Active trips
    6. Pending alerts
    """
    login_res = client.post(
        "/api/v1/auth/login",
        json={
            "email": "officer@civictrack.amc.gov.in",
            "password": "CivicTrack@2026",
        },
    )
    token = login_res.json()["access_token"]

    response = client.get(
        "/api/v1/dashboard/stats?period=today",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    data = response.json()

    assert data["period"] == "today"
    stats = data["stats"]

    assert stats["total_vehicles"] == 48
    assert stats["active_vehicles"] == 36
    assert stats["available_vehicles"] == 8
    assert stats["maintenance_vehicles"] == 4
    assert stats["active_trips"] >= 1
    assert stats["pending_alerts"] >= 0

    assert len(data["activities"]) > 0
    assert len(data["alerts"]) > 0
    assert len(data["ward_progress"]) > 0


def test_dashboard_period_filters(client):
    """Tests that changing period filter adjusts counts properly."""
    login_res = client.post(
        "/api/v1/auth/login",
        json={
            "email": "officer@civictrack.amc.gov.in",
            "password": "CivicTrack@2026",
        },
    )
    token = login_res.json()["access_token"]

    res_today = client.get("/api/v1/dashboard/stats?period=today", headers={"Authorization": f"Bearer {token}"})
    res_month = client.get("/api/v1/dashboard/stats?period=month", headers={"Authorization": f"Bearer {token}"})

    assert res_today.status_code == 200
    assert res_month.status_code == 200

    today_trips = res_today.json()["stats"]["active_trips"]
    month_trips = res_month.json()["stats"]["active_trips"]
    assert month_trips > today_trips
