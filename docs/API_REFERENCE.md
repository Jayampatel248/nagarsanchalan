# CivicTrack API Reference

**Base URL**: `http://localhost:8000`  
**API Version**: `/api/v1`  
**Documentation**: `http://localhost:8000/docs` (Swagger UI)  

---

## 1. System Health

### `GET /api/health`
Direct health verification endpoint required by master prompt.

**Response `200 OK`**:
```json
{
  "status": "healthy",
  "service": "CivicTrack API"
}
```

---

## 2. Authentication

### `POST /api/v1/auth/login`
Authenticates municipal credentials and returns signed JWT access token.

**Request Body**:
```json
{
  "email": "officer@civictrack.amc.gov.in",
  "password": "CivicTrack@2026"
}
```

**Response `200 OK`**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": 2,
    "full_name": "Alisha Nicholls",
    "email": "officer@civictrack.amc.gov.in",
    "role": "officer",
    "department": "Ward 4 – Anand Fleet Division",
    "is_active": true,
    "created_at": "2026-11-04T16:00:00Z",
    "updated_at": "2026-11-04T16:00:00Z"
  }
}
```

### `GET /api/v1/auth/me`
Retrieves currently authenticated user profile based on Bearer token.

**Headers**:
`Authorization: Bearer <access_token>`

**Response `200 OK`**:
```json
{
  "id": 2,
  "full_name": "Alisha Nicholls",
  "email": "officer@civictrack.amc.gov.in",
  "role": "officer",
  "department": "Ward 4 – Anand Fleet Division",
  "is_active": true,
  "created_at": "2026-11-04T16:00:00Z",
  "updated_at": "2026-11-04T16:00:00Z"
}
```

---

## 3. Fleet Dashboard & Telemetry

### `GET /api/v1/dashboard/stats`
Fetches operational summary statistics, live vehicle telemetry, and alerts.

**Query Parameters**:
- `period`: Filter timeframe (`today`, `week`, `month`) - Default: `today`

**Response `200 OK`**:
```json
{
  "period": "today",
  "stats": {
    "total_vehicles": 48,
    "active_vehicles": 36,
    "available_vehicles": 8,
    "maintenance_vehicles": 4,
    "active_trips": 28,
    "pending_alerts": 3,
    "fleet_utilization_percent": 86
  },
  "activities": [
    {
      "id": "ACT-101",
      "vehicle_no": "GJ-23-GA-1044",
      "type": "Waste Tipper",
      "driver_name": "Mahesh V. Parmar",
      "ward": "Ward 1 – Station Area",
      "route_name": "Morning Collection Route A-3",
      "speed_kmh": 24,
      "status": "on_route",
      "last_updated": "2026-11-04T16:15:00Z"
    }
  ],
  "alerts": [
    {
      "id": "ALT-401",
      "severity": "critical",
      "vehicle_no": "GJ-23-GB-2089",
      "alert_type": "Route Deviation",
      "description": "Vehicle diverted 850m off designated Gamdi Road corridor into unapproved sector.",
      "timestamp": "2026-11-04T16:10:00Z",
      "ward": "Ward 2",
      "resolved": false
    }
  ],
  "ward_progress": [
    {
      "ward_name": "Ward 1 (Station & Market)",
      "completed_percent": 78,
      "total_checkpoints": 64,
      "completed_checkpoints": 50
    }
  ],
  "is_demo_fallback": false
}
```

