import uuid
import pytest


def test_1_officer_signup_workflow_pending_status(client):
    """1 & 2: Fleet Officer registers -> account created as Pending -> cannot log in."""
    unique_email = f"officer.{uuid.uuid4().hex[:8]}@amc.gov.in"

    reg_res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Test Officer Workflow",
            "email": unique_email,
            "password": "SecurePassword123!",
            "role": "officer",
            "department": "Sanitation Fleet Division",
            "phone": "+91 99999 88888",
            "employee_id": "AMC-OFF-999",
        },
    )
    assert reg_res.status_code == 201
    data = reg_res.json()
    assert data["approval_status"] == "pending"
    assert "waiting for Admin approval" in data["message"]
    assert "access_token" not in data
    assert data["user"]["approval_status"] == "pending"

    # Pending officer cannot login
    login_res = client.post(
        "/api/v1/auth/login",
        json={
            "email": unique_email,
            "password": "SecurePassword123!",
        },
    )
    assert login_res.status_code == 403
    assert "waiting for Admin approval" in login_res.json()["detail"]


def test_2_driver_signup_workflow_pending_status(client):
    """3 & 4: Vehicle Driver registers -> account created as Pending -> cannot log in."""
    unique_email = f"driver.{uuid.uuid4().hex[:8]}@amc.gov.in"

    reg_res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Test Driver Workflow",
            "email": unique_email,
            "password": "DriverPassword123!",
            "role": "driver",
            "department": "Solid Waste Collection",
            "phone": "+91 98888 77777",
            "employee_id": "AMC-DRV-888",
        },
    )
    assert reg_res.status_code == 201
    assert reg_res.json()["approval_status"] == "pending"

    # Pending driver cannot login
    login_res = client.post(
        "/api/v1/auth/login",
        json={
            "email": unique_email,
            "password": "DriverPassword123!",
        },
    )
    assert login_res.status_code == 403
    assert "waiting for Admin approval" in login_res.json()["detail"]


def test_3_admin_login_and_view_pending_requests(client):
    """5 & 6: Admin logs in and views pending registration requests."""
    admin_login = client.post(
        "/api/v1/auth/login",
        json={
            "email": "admin@civictrack.amc.gov.in",
            "password": "Admin@AMC2026!",
        },
    )
    assert admin_login.status_code == 200
    token = admin_login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Dedicated pending requests endpoint
    pending_res = client.get("/api/v1/admin/users/pending", headers=headers)
    assert pending_res.status_code == 200
    pending_users = pending_res.json()
    assert isinstance(pending_users, list)
    for u in pending_users:
        assert u["approval_status"] == "pending"


def test_4_admin_approves_officer_and_allows_login(client):
    """7 & 8: Admin approves Officer -> records approved_by & approved_at -> Officer logs in."""
    unique_email = f"approved.officer.{uuid.uuid4().hex[:8]}@amc.gov.in"
    client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Kailash Patel",
            "email": unique_email,
            "password": "KailashPassword123!",
            "role": "officer",
        },
    )

    # Admin Login
    admin_token = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@civictrack.amc.gov.in", "password": "Admin@AMC2026!"},
    ).json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    users = client.get("/api/v1/admin/users?approval_status=pending", headers=admin_headers).json()
    target_user = next((u for u in users if u["email"] == unique_email), None)
    assert target_user is not None
    user_id = target_user["id"]

    # Explicit POST approve endpoint
    approve_res = client.post(f"/api/v1/admin/users/{user_id}/approve", headers=admin_headers)
    assert approve_res.status_code == 200
    approved_data = approve_res.json()
    assert approved_data["approval_status"] == "approved"
    assert approved_data["approved_by"] is not None
    assert approved_data["approved_at"] is not None

    # Officer can now log in
    officer_login = client.post(
        "/api/v1/auth/login",
        json={"email": unique_email, "password": "KailashPassword123!"},
    )
    assert officer_login.status_code == 200
    assert "access_token" in officer_login.json()
    assert officer_login.json()["user"]["approval_status"] == "approved"


def test_5_officer_restricted_from_admin_apis(client):
    """9: Officer cannot access Admin User Management APIs."""
    officer_token = client.post(
        "/api/v1/auth/login",
        json={"email": "officer@civictrack.amc.gov.in", "password": "CivicTrack@2026"},
    ).json()["access_token"]
    headers = {"Authorization": f"Bearer {officer_token}"}

    res = client.get("/api/v1/admin/users", headers=headers)
    assert res.status_code == 403


def test_6_admin_rejects_driver_with_reason(client):
    """10 & 11: Admin rejects Driver with reason -> Driver cannot log in and sees rejection reason."""
    unique_email = f"rejected.driver.{uuid.uuid4().hex[:8]}@amc.gov.in"
    client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Raju Driver",
            "email": unique_email,
            "password": "DriverPassword123!",
            "role": "driver",
        },
    )

    admin_token = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@civictrack.amc.gov.in", "password": "Admin@AMC2026!"},
    ).json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    users = client.get("/api/v1/admin/users?approval_status=pending", headers=admin_headers).json()
    target_user = next((u for u in users if u["email"] == unique_email), None)
    assert target_user is not None
    user_id = target_user["id"]

    # Explicit POST reject endpoint with reason
    rejection_msg = "Invalid commercial heavy vehicle driving license."
    reject_res = client.post(
        f"/api/v1/admin/users/{user_id}/reject",
        headers=admin_headers,
        json={"rejection_reason": rejection_msg},
    )
    assert reject_res.status_code == 200
    assert reject_res.json()["approval_status"] == "rejected"
    assert reject_res.json()["rejection_reason"] == rejection_msg

    # Driver cannot log in and receives the rejection reason
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": unique_email, "password": "DriverPassword123!"},
    )
    assert login_res.status_code == 403
    assert "rejected" in login_res.json()["detail"].lower()
    assert rejection_msg in login_res.json()["detail"]


def test_7_inactive_account_blocked(client):
    """12 & 13: Inactive users cannot log in or access protected APIs."""
    unique_email = f"deactivated.{uuid.uuid4().hex[:8]}@amc.gov.in"
    admin_token = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@civictrack.amc.gov.in", "password": "Admin@AMC2026!"},
    ).json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    # Admin creates an approved officer
    user = client.post(
        "/api/v1/admin/users",
        headers=admin_headers,
        json={
            "full_name": "Temporary Staff",
            "email": unique_email,
            "password": "Password123!",
            "role": "officer",
            "approval_status": "approved",
            "is_active": True,
        },
    ).json()

    # Admin deactivates account
    toggle_res = client.patch(f"/api/v1/admin/users/{user['id']}/toggle-active", headers=admin_headers)
    assert toggle_res.status_code == 200
    assert toggle_res.json()["is_active"] is False

    # Login fails for deactivated user
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": unique_email, "password": "Password123!"},
    )
    assert login_res.status_code == 403
    assert "deactivated" in login_res.json()["detail"].lower()


def test_8_public_signup_cannot_create_admin(client):
    """14: Public signup cannot create Admin accounts."""
    res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Fake Admin",
            "email": "fake.admin@amc.gov.in",
            "password": "Password123!",
            "role": "admin",
        },
    )
    assert res.status_code in (400, 422)


def test_9_duplicate_registration_prevented(client):
    """15: Duplicate registration returns 400 error."""
    email = "officer@civictrack.amc.gov.in"
    res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Duplicate Officer",
            "email": email,
            "password": "Password123!",
            "role": "officer",
        },
    )
    assert res.status_code == 400
    assert "already exists" in res.json()["detail"].lower()


def test_10_protect_last_active_admin(client):
    """16: Cannot remove or deactivate the only active Administrator."""
    admin_token = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@civictrack.amc.gov.in", "password": "Admin@AMC2026!"},
    ).json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    users = client.get("/api/v1/admin/users?role=admin", headers=admin_headers).json()
    assert len(users) >= 1
    root_admin_id = users[0]["id"]

    # Attempting to delete the root admin must fail
    del_res = client.delete(f"/api/v1/admin/users/{root_admin_id}", headers=admin_headers)
    assert del_res.status_code == 400
    assert "only active administrator" in del_res.json()["detail"].lower()

    # Attempting to deactivate must fail
    toggle_res = client.patch(f"/api/v1/admin/users/{root_admin_id}/toggle-active", headers=admin_headers)
    assert toggle_res.status_code == 400
    assert "only active administrator" in toggle_res.json()["detail"].lower()


def test_11_role_change_between_officer_and_driver(client):
    """17: Admin can change roles between Fleet Officer and Vehicle Driver."""
    unique_email = f"switch.role.{uuid.uuid4().hex[:8]}@amc.gov.in"
    admin_token = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@civictrack.amc.gov.in", "password": "Admin@AMC2026!"},
    ).json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    user = client.post(
        "/api/v1/admin/users",
        headers=admin_headers,
        json={
            "full_name": "Manoj Driver",
            "email": unique_email,
            "password": "Password123!",
            "role": "driver",
            "approval_status": "approved",
        },
    ).json()
    assert user["role"] == "driver"

    # Admin promotes to Fleet Officer
    update_res = client.put(
        f"/api/v1/admin/users/{user['id']}",
        headers=admin_headers,
        json={"role": "officer"},
    )
    assert update_res.status_code == 200
    assert update_res.json()["role"] == "officer"


def test_12_admin_stats_metrics(client):
    """18: Admin stats endpoint returns all required metrics."""
    admin_token = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@civictrack.amc.gov.in", "password": "Admin@AMC2026!"},
    ).json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    stats_res = client.get("/api/v1/admin/stats", headers=admin_headers)
    assert stats_res.status_code == 200
    data = stats_res.json()
    assert "total_users" in data
    assert "pending_approvals" in data
    assert "approved_users" in data
    assert "rejected_users" in data
    assert "active_fleet_officers" in data
    assert "active_vehicle_drivers" in data
    assert "administrators" in data
