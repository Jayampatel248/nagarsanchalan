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

try:
    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode('utf-8'))
        token = res.get("access_token")
        user = res.get("user")
        print("Logged in successfully as Driver 1:")
        print("User:", user)

        # Now test /api/v1/trips/
        req_trips = urllib.request.Request(
            "http://localhost:8000/api/v1/trips/",
            headers={"Authorization": f"Bearer {token}"}
        )
        with urllib.request.urlopen(req_trips) as r_trips:
            trips_res = json.loads(r_trips.read().decode('utf-8'))
            print("\nTrips returned for Driver 1:")
            trips = trips_res if isinstance(trips_res, list) else trips_res.get("data", [])
            for t in trips:
                if t.get("status") == "in_progress":
                    print("IN PROGRESS TRIP:", t)

except Exception as e:
    print("Error:", e)

