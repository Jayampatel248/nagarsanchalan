def test_login_success(client):
    """Tests authenticating as Fleet Officer with seeded credentials."""
    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": "officer@civictrack.amc.gov.in",
            "password": "CivicTrack@2026",
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == "officer@civictrack.amc.gov.in"
    assert data["user"]["role"] == "officer"


def test_login_invalid_password(client):
    """Tests rejection on incorrect password."""
    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": "officer@civictrack.amc.gov.in",
            "password": "WrongPassword999",
        },
    )
    assert response.status_code == 401
    assert "Incorrect municipal email or password" in response.json()["detail"]


def test_protected_me_endpoint(client):
    """Tests accessing protected /api/v1/auth/me with Bearer token."""
    login_res = client.post(
        "/api/v1/auth/login",
        json={
            "email": "officer@civictrack.amc.gov.in",
            "password": "CivicTrack@2026",
        },
    )
    token = login_res.json()["access_token"]

    me_res = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert me_res.status_code == 200
    user = me_res.json()
    assert user["email"] == "officer@civictrack.amc.gov.in"
    assert user["role"] == "officer"


def test_protected_me_unauthorized(client):
    """Tests rejection when no token is provided."""
    response = client.get("/api/v1/auth/me")
    assert response.status_code == 401
