# CIVICTRACK – ADMIN APPROVAL & USER MANAGEMENT SYSTEM
## Comprehensive Implementation & Verification Report

**Project:** CivicTrack – Smart Municipal Fleet Management System  
**Organization:** Anand Municipal Corporation (AMC), Gujarat, India  
**Team:** ATMIYA  
**Challenge:** Seva First Innovation Challenge (SFIC) Gujarat 2026 | Problem Statement: PS000169  
**Workspace:** `C:\ATMIYA`  
**Report Date:** 2026-11-05  

---

## 1. Executive Summary

The CivicTrack application has been successfully enhanced with a full-stack **Admin Approval & User Management System**. The implementation strictly maintains the existing CivicTrack brand identity, the royal-blue sidebar navigation, and the dual-panel interactive sliding authentication screen, while introducing rigorous security guards, automated database migrations, and a centralized administrative workspace.

### Key Capabilities Delivered
1. **Approval-Gated Registration:** Self-registered Fleet Officers and Vehicle Drivers are created in `pending` status. They receive an explicit waiting notice and are blocked from dashboard and protected API access until an Administrator grants authorization.
2. **Central Admin Management:** Centralized workspace within the Admin Dashboard with the exact 6 summary KPI cards and 6 dedicated filtering tabs.
3. **1-Click Review Workflow:** Administrators can approve requests (recording Admin ID and timestamp) or reject them with an optional customized rejection reason.
4. **Administrative User Provisioning & Role Switching:** Administrators can pre-approve and provision officers and drivers, modify account parameters, and switch roles between Fleet Officer and Vehicle Driver.
5. **Multi-Layer Access Control:** Driver and officer role restrictions enforced in backend dependencies (`get_current_active_admin`, `get_current_active_officer`) and frontend routing (`RoleRoute`).
6. **Last Administrator Protection:** Safety guards prevent accidental removal, role-change, or deactivation of the last remaining active Administrator.

---

## 2. Database Changes & Compatibility

The `User` SQLAlchemy model (`backend/app/models/user.py`) was enhanced without resetting or destroying existing municipal data.

### Updated Schema Specification
| Field Name | Type | Constraints / Defaults | Description |
|---|---|---|---|
| `id` | Integer | Primary Key, Autoincrement | Unique user identifier |
| `full_name` | String(150) | `nullable=False` | Full municipal personnel name |
| `email` | String(255) | Unique, Index, `nullable=False` | Official email address |
| `hashed_password` | String(255) | `nullable=False` | Bcrypt hashed credentials |
| `role` | String(50) | `default="officer"`, Index | `'admin'`, `'officer'`, or `'driver'` |
| `department` | String(150) | Nullable | e.g. Solid Waste Fleet / Ward 4 |
| `phone` | String(20) | Nullable | Contact number (+91) |
| `employee_id` | String(50) | Nullable | Municipal badge (e.g. AMC-FLT-102) |
| `approval_status` | String(20) | `default="pending"`, Index | `'pending'`, `'approved'`, `'rejected'` |
| `is_active` | Boolean | `default=True`, `nullable=False` | Active state toggle |
| `rejection_reason`| Text | Nullable | Custom reason given upon rejection |
| `approved_by` | Integer | `ForeignKey("users.id")`, Nullable | Administrator who approved/rejected |
| `approved_at` | DateTime(tz) | Nullable | Timestamp of approval/rejection decision |
| `created_at` | DateTime(tz) | Server Default `func.now()` | Registration timestamp |
| `updated_at` | DateTime(tz) | Server Default & OnUpdate | Record modification timestamp |

### Auto-Migration & Database Compatibility
* **SQLite / PostgreSQL Safe Migration:** Built into `init_db()` in `backend/app/database/session.py`. It inspects table schemas on startup via `PRAGMA table_info` (SQLite) or `information_schema.columns` (PostgreSQL) and safely adds missing columns without data loss.
* **Backward Compatibility Property:** A hybrid `@property def status` maps to `approval_status`, ensuring existing queries and serializers remain functional.

---

## 3. Implemented API Endpoints

All APIs adhere to standard REST principles and versioning under `/api/v1/`.

### Authentication Endpoints (`/api/v1/auth`)
* `POST /api/v1/auth/register`: Public registration for Fleet Officers and Vehicle Drivers. Enforces role restriction (cannot register as `admin`), creates user with `approval_status="pending"`, returns HTTP 201 without JWT access token.
* `POST /api/v1/auth/login`: Validates credentials, checks `is_active` (blocks inactive with HTTP 403), checks `approval_status` (blocks `pending` and `rejected` with descriptive error details including `rejection_reason`).
* `GET /api/v1/auth/me`: Protected profile endpoint returning currently authenticated user's role and approval state.

### Central Admin Endpoints (`/api/v1/admin`) — *Requires Admin JWT*
* `GET /api/v1/admin/stats`: Aggregate counts returning:
  * `total_users`
  * `pending_approvals`
  * `approved_users`
  * `rejected_users`
  * `active_fleet_officers`
  * `active_vehicle_drivers`
  * `administrators`
  * `active_accounts`
* `GET /api/v1/admin/users`: Search and filter users by `approval_status`, `role`, and query keyword.
* `GET /api/v1/admin/users/pending`: Dedicated list of pending registration requests.
* `GET /api/v1/admin/users/{id}`: Detailed user record inspection.
* `POST /api/v1/admin/users`: Admin provisions a pre-approved municipal officer, driver, or co-admin.
* `PUT /api/v1/admin/users/{id}`: Edit user profile, contact info, and switch roles between Fleet Officer and Vehicle Driver.
* `POST /api/v1/admin/users/{id}/approve`: Approves user, sets `approved_by` and `approved_at`.
* `POST /api/v1/admin/users/{id}/reject`: Rejects user with optional `rejection_reason`.
* `PATCH /api/v1/admin/users/{id}/status`: Generic approval status updater.
* `PATCH /api/v1/admin/users/{id}/toggle-active`: Toggles user active state (safeguards last administrator).
* `DELETE /api/v1/admin/users/{id}`: Safely removes user account (safeguards last administrator).

---

## 4. Frontend User Experience & Workflows

### A. Signup and Approval Workflow
1. User clicks **Sign Up** on the dual-panel animated login page (`/login`).
2. User selects their operational role: **Fleet Officer** or **Vehicle Driver**.
3. User fills in Name, Municipal Email, Phone, Employee ID, Department, and Password.
4. On submit, user is **not** redirected to the dashboard.
5. The screen presents the confirmation:
   > *"Registration successful. Your account is waiting for Admin approval."*
   > *"Your account request has been registered with status: PENDING APPROVAL. You will be able to log in once approved by the Municipal Administrator."*
6. If the user attempts to log in before approval, the sign-in form highlights:
   > *"Registration pending. Your account is waiting for Admin approval. Please contact the municipal administrator."*
7. If the account is rejected, the login screen displays the rejection reason:
   > *"Your account registration was rejected by the Municipal Administrator. Reason: [Custom Reason]"*

### B. Central Admin Dashboard & Management Interface
Located on `/dashboard` (via the **User Approvals & Management** tab) and directly at `/admin/users`:

#### 1. Exact 6 Summary Cards (Prompt Requirement 3)
* **Total Users:** Aggregate registered accounts.
* **Pending Approvals:** Real-time counter of unapproved applicants with alert pulse.
* **Approved Users:** Authorized municipal personnel.
* **Rejected Users:** Declined applications.
* **Active Fleet Officers:** Active ward fleet supervisors.
* **Active Vehicle Drivers:** Active municipal vehicle operators.

#### 2. Exact 6 Filtering Tabs (Prompt Requirement 3)
* **All Users:** Complete registry.
* **Pending Requests:** Unprocessed requests with badge counter.
* **Fleet Officers:** Ward operations supervisors.
* **Vehicle Drivers:** Operational vehicle drivers.
* **Approved Users:** Authorized active staff.
* **Rejected Users:** Applications declined with stated reasons.

#### 3. Administrative Action Modals & Controls
* **Approve Action:** 1-click green approve button immediately grants access.
* **Reject Action with Reason Modal:** Prompts for an optional explanation (e.g., license renewal required) recorded in the audit trail and visible to the applicant.
* **Provision User Modal:** Allows Admin to add staff with pre-approved status.
* **Edit & Role Switcher Modal:** Allows editing full profile and switching roles between Fleet Officer and Vehicle Driver.
* **Account Deactivation Switch:** 1-click toggle to disable access.
* **Safe Removal Dialog:** Confirmation dialog with protection preventing deletion of the primary administrator.

---

## 5. Security & Access Control Verification

| Security Rule | Enforcement Layer | Behavior |
|---|---|---|
| Admin API Protection | Backend Dependency (`get_current_active_admin`) | Rejects non-admin JWT with HTTP 403 Forbidden |
| Driver API Restriction | Backend Dependency (`get_current_active_officer`) | Drivers rejected from Officer & Admin routes with HTTP 403 |
| Unapproved Login Block | Backend Endpoint (`POST /auth/login`) | Rejects `pending` and `rejected` users with HTTP 403 |
| Continuous Session Validation | Backend Dependency (`get_current_user`) | Validates user existence, active status, and approval on every request |
| Public Admin Signup Block | Backend Validation (`POST /auth/register`) | Public signup strictly rejects `role="admin"` with HTTP 400 |
| Last Admin Protection | Backend Controllers (`PUT`, `DELETE`, `PATCH /toggle-active`) | Prevents removing, demoting, or deactivating the last active Admin |
| Frontend URL Guard | React Router (`RoleRoute allowedRoles={['admin']}`) | Manual URL navigation to `/admin/users` redirects non-admins to `/dashboard` |
| Sidebar Role Filter | React Component (`Sidebar.tsx`) | Admin navigation hidden for Officer and Driver roles |

---

## 6. Test Suite & Verification Results

### Backend Automated Pytest Suite (`backend/tests/`)
All 20 backend test cases passed in 9.36s:

```
tests/test_admin_approvals.py::test_1_officer_signup_workflow_pending_status PASSED
tests/test_admin_approvals.py::test_2_driver_signup_workflow_pending_status PASSED
tests/test_admin_approvals.py::test_3_admin_login_and_view_pending_requests PASSED
tests/test_admin_approvals.py::test_4_admin_approves_officer_and_allows_login PASSED
tests/test_admin_approvals.py::test_5_officer_restricted_from_admin_apis PASSED
tests/test_admin_approvals.py::test_6_admin_rejects_driver_with_reason PASSED
tests/test_admin_approvals.py::test_7_inactive_account_blocked PASSED
tests/test_admin_approvals.py::test_8_public_signup_cannot_create_admin PASSED
tests/test_admin_approvals.py::test_9_duplicate_registration_prevented PASSED
tests/test_admin_approvals.py::test_10_protect_last_active_admin PASSED
tests/test_admin_approvals.py::test_11_role_change_between_officer_and_driver PASSED
tests/test_admin_approvals.py::test_12_admin_stats_metrics PASSED
tests/test_auth.py::test_login_success PASSED
tests/test_auth.py::test_login_invalid_password PASSED
tests/test_auth.py::test_protected_me_endpoint PASSED
tests/test_auth.py::test_protected_me_unauthorized PASSED
tests/test_dashboard.py::test_dashboard_stats PASSED
tests/test_dashboard.py::test_dashboard_period_filters PASSED
tests/test_health.py::test_required_api_health_endpoint PASSED
tests/test_health.py::test_v1_health_endpoint PASSED

======================= 20 passed in 9.36s =======================
```

### Frontend TypeScript Production Build
```
> tsc && vite build

✓ 1616 modules transformed.
dist/index.html                   1.13 kB │ gzip:  0.63 kB
dist/assets/index-CRbkzw7J.css   54.87 kB │ gzip: 10.09 kB
dist/assets/index-BLpKwZnT.js   320.94 kB │ gzip: 87.43 kB
✓ built in 7.14s
```

---

## 7. Incomplete Features & Scope Compliance

* **Incomplete Features:** None within the scope of Part 1 / Admin Approval & User Management.
* **Scope Integrity:** Part 2 (Live GPS Maps, IoT Telemetry, Route Assignment) and Part 3 (Fuel Tracking, Maintenance Work Orders) remain clearly scaffolded and were not prematurely started, preserving the 3-part competition structure.

---

## 8. Exact Commands to Run

### Start Backend FastAPI Server
```powershell
cd C:\ATMIYA\backend
C:\Users\DC\AppData\Local\Programs\Python\Python311\python.exe run.py
```
*API docs available at: `http://127.0.0.1:8000/docs`*

### Start Frontend React Dev Server
```powershell
cd C:\ATMIYA\frontend
npm run dev -- --host
```
*Frontend available at: `http://127.0.0.1:5173/login`*

### Run Automated Backend Test Suite
```powershell
cd C:\ATMIYA\backend
C:\Users\DC\AppData\Local\Programs\Python\Python311\python.exe -m pytest -v
```

### Run Frontend Production Build Check
```powershell
cd C:\ATMIYA\frontend
npm run build
```

---

## 9. Seed Test Credentials

| Role | Email | Password | Initial State |
|---|---|---|---|
| **Central Admin** | `admin@civictrack.amc.gov.in` | `Admin@AMC2026!` | Approved |
| **Fleet Officer** | `officer@civictrack.amc.gov.in` | `CivicTrack@2026` | Approved |
| **Vehicle Driver** | `driver@civictrack.amc.gov.in` | `Driver@2026` | Approved |
| **Pending Officer** | `kirit.joshi@anandmunicipal.org` | `Pending@2026` | Pending Approval |
| **Pending Driver** | `suresh.solanki@anandmunicipal.org` | `Pending@2026` | Pending Approval |
| **Rejected Driver** | `vijay.makwana@anandmunicipal.org` | `Driver@2026` | Rejected (Document Reason) |

