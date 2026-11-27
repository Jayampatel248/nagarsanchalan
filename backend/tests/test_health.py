def test_required_api_health_endpoint(client):
    """
    Verifies Section 9 requirement:
    GET /api/health returns status: healthy, service: CivicTrack API
    """
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] == "CivicTrack API"


def test_v1_health_endpoint(client):
    """Verifies versioned health endpoint at /api/v1/health."""
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "Anand Municipal Corporation" in data["municipality"]
