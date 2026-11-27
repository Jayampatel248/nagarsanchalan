import urllib.request
import json

# Login as Driver 1
login_data = json.dumps({
    "email": "driver@civictrack.amc.gov.in",
    "password": "Driver@2026"
}).encode('utf-8')

req = urllib.request.Request(
    "http://localhost:8000/api/v1/auth/login",
    data=login_data,
    headers={"Content-Type": "application/json"}
)

with urllib.request.urlopen(req) as resp:
    res = json.loads(resp.read().decode('utf-8'))
    token = res.get("access_token")

# Check /api/v1/routes/assignments
req_assign = urllib.request.Request(
    "http://localhost:8000/api/v1/routes/assignments",
    headers={"Authorization": f"Bearer {token}"}
)
with urllib.request.urlopen(req_assign) as resp:
    assignments = json.loads(resp.read().decode('utf-8'))
    print("--- ASSIGNMENTS RETURNED ---")
    print(assignments)

# Check /api/v1/trips/
req_trips = urllib.request.Request(
    "http://localhost:8000/api/v1/trips/",
    headers={"Authorization": f"Bearer {token}"}
)
with urllib.request.urlopen(req_trips) as resp:
    trips = json.loads(resp.read().decode('utf-8'))
    print("\n--- TRIPS RETURNED ---")
    print(trips)

