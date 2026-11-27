import urllib.request
import urllib.parse
import json

BASE_URL = "http://localhost:8000/api/v1"

def api_call(path, method="GET", data=None, token=None):
    url = f"{BASE_URL}{path}"
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    body = json.dumps(data).encode("utf-8") if data else None
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    with urllib.request.urlopen(req) as resp:
        return resp.status, json.loads(resp.read().decode("utf-8"))

def run_driver_flow():
    # 1. Driver Login
    status, login_res = api_call(
        "/auth/login",
        method="POST",
        data={"email": "driver@civictrack.amc.gov.in", "password": "Driver@2026"}
    )
    assert status == 200, f"Driver login failed: {login_res}"
    token = login_res["access_token"]
    print("[1/5] Driver login successful.")

    # 2. Get Driver Assignments & Trips
    status, duties = api_call("/routes/assignments", token=token)
    assert status == 200
    print(f"[2/5] Retrieved {len(duties)} duty assignment(s) for driver.")

    status, trips = api_call("/trips/", token=token)
    assert status == 200
    print(f"      Retrieved {len(trips)} trip(s) for driver.")

    # 3. If there is an active trip, end it
    for t in trips:
        if t["status"] == "in_progress":
            s_end, end_res = api_call(
                f"/trips/{t['id']}/end",
                method="POST",
                data={"end_lat": 22.5645, "end_lng": 72.9580, "distance_km": 4.5},
                token=token
            )
            print(f"      Ended existing active trip #{t['id']}: HTTP {s_end}")

    # 4. Start a fresh trip on the first assignment
    first_duty = duties[0]
    status, new_trip = api_call(
        "/trips/start",
        method="POST",
        data={
            "assignment_id": first_duty["id"],
            "start_lat": 22.5587,
            "start_lng": 72.9627,
            "is_simulated": True
        },
        token=token
    )
    assert status in [200, 201], f"Start trip failed: {new_trip}"
    trip_id = new_trip["id"]
    print(f"[3/5] Started new Trip #{trip_id} for Vehicle {new_trip['vehicle_reg']}.")

    # 5. Send GPS Ping
    status, ping_res = api_call(
        "/gps/ping",
        method="POST",
        data={
            "trip_id": trip_id,
            "vehicle_id": new_trip["vehicle_id"],
            "latitude": 22.5601,
            "longitude": 72.9645,
            "speed_kmh": 28.0,
            "heading_deg": 45.0,
            "accuracy_m": 4.0,
            "is_simulated": True
        },
        token=token
    )
    assert status in [200, 201], f"GPS ping failed: {ping_res}"
    print(f"[4/5] Broadcasted GPS point for Trip #{trip_id} (speed: 28 km/h).")

    # 6. Verify Checkpoint Visits
    status, cps = api_call(f"/trips/{trip_id}/checkpoints", token=token)
    assert status == 200
    print(f"[5/5] Trip #{trip_id} has {len(cps)} checkpoints initialized.")
    for cp in cps:
        print(f"      CP #{cp['service_point_id']}: {cp['service_point_name']} -> {cp['status']}")

    print("\n[ALL TESTS PASSED] Driver end-to-end workflow verified successfully!")

if __name__ == "__main__":
    run_driver_flow()

