# CivicTrack – Smart Municipal Fleet Management System

> **Tagline**: Smarter Tracking. Smarter Cities.  
> **Team Name**: ATMIYA  
> **Competition**: Seva First Innovation Challenge (SFIC) Gujarat 2026  
> **Problem Statement**: PS000169 – Smart Vehicle Fleet Management System  
> **Target Organization**: Anand Municipal Corporation (AMC), Gujarat, India  
> **Current Phase**: PART 1 (Foundation, Brand Identity, UI/UX, and Dashboard)

---

## 1. Project Overview

**CivicTrack** is a centralized, municipal-grade vehicle fleet management platform engineered specifically for urban local bodies in Gujarat, with primary focus on **Anand Municipal Corporation (AMC)**.

Municipal operations require daily dispatch and monitoring of dozens of heavy vehicles: waste collection tippers, hydraulic mechanical sweepers, drinking water tankers, dumpers, and road repair inspection vans. CivicTrack solves the operational blind spots of fuel pilferage, unauthorized route deviation, delayed waste collection, and unmonitored vehicle breakdowns.

---

## 2. Problem Statement (PS000169)

Municipal corporations face substantial challenges in tracking municipal fleet operations:
1. **Lack of Centralized Operational Visibility**: Fleet officers lack an integrated control desk to view live active versus idle vehicles across municipal wards.
2. **Route Deviation & Ghost Trips**: Vehicles frequently skip designated waste collection points or divert into unapproved sectors without detection.
3. **Delayed Breakdown Response**: When a sanitation tipper breaks down mid-shift, dispatching a replacement vehicle takes hours, disrupting citizen services.
4. **Fuel Fraud & Maintenance Deficits**: Fuel logging remains paper-based and prone to manual tampering without photographic odometer verification.

---

## 3. Proposed Solution

CivicTrack delivers a unified digital platform structured in three development phases:
- **Part 1 (Foundation & Command Dashboard)**: High-performance React TypeScript dashboard, royal blue / periwinkle brand identity with custom SVG logo, role-based authentication (Admin, Officer, Driver), FastAPI backend with SQLAlchemy models and automated health monitoring.
- **Part 2 (Fleet Telematics & GIS Route Engine)**: Vehicle/driver CRUD, live interactive OpenStreetMap / Leaflet tracking, ward geofencing, route waypoint deviation alerts, and shift logs.
- **Part 3 (Fuel Audit & Incident Management)**: Photographic odometer verification, fuel anomaly detection, breakdown emergency SOS dispatch, and municipal PDF audit generation.

---

## 4. Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Bundler & Tooling**: Vite 5
- **Styling**: Tailwind CSS 3.4 (custom design system tokens)
- **Routing**: React Router DOM v6
- **Icons**: Lucide React
- **Typography**: Plus Jakarta Sans

### Backend
- **Framework**: FastAPI (Python 3.11)
- **Server**: Uvicorn ASGI Server
- **ORM**: SQLAlchemy 2.0
- **Validation**: Pydantic v2 & Pydantic-Settings
- **Security & Auth**: PyJWT, Passlib (bcrypt salted password hashing)
- **Database Drivers**: Psycopg2-binary (PostgreSQL), SQLite3 (local fallback)
- **Testing**: Pytest, HTTPX

---

## 5. Architectural Diagram

```
+-------------------------------------------------------------+
|               CivicTrack Web Client (React 18)              |
|  - Dashboard Widgets     - Role-Based Authentication (RBAC) |
|  - Live Vehicle Feed     - Interactive Period Filter Bar    |
+-------------------------------------------------------------+
                              |
                     REST API (Bearer JWT)
                              v
+-------------------------------------------------------------+
|                   FastAPI Backend (/api/v1)                 |
|  - Health Endpoint: GET /api/health                         |
|  - Auth Controller: POST /login, GET /me                    |
|  - Telemetry Desk:  GET /dashboard/stats                    |
+-------------------------------------------------------------+
                              |
                    SQLAlchemy 2.0 ORM
                              v
+-------------------------------------------------------------+
|                      Database Engine                        |
|  - Primary: PostgreSQL 15+ (Production)                     |
|  - Fallback: SQLite3 (Local Dev Standby)                    |
+-------------------------------------------------------------+
```

---

## 6. Project Directory Structure

```
C:\ATMIYA\
├── frontend/
│   ├── public/
│   │   └── logo.svg                 # CivicTrack location pin + route logo
│   ├── src/
│   │   ├── assets/                  # Brand vectors
│   │   ├── components/
│   │   │   ├── common/              # Logo, BrandBadge, Button, Input, Card, StatCard, Badge
│   │   │   ├── layout/              # Sidebar (Royal Blue Pill), TopHeader, Breadcrumb, UserProfileWidget
│   │   │   ├── dashboard/           # WelcomeBanner, SummaryMetrics, StatusDonut, Utilization, Activity, Alerts
│   │   │   └── feedback/            # NoticeBanner, EmptyState, LoadingSpinner
│   │   ├── context/                 # AuthContext (JWT session state & demo role switcher)
│   │   ├── hooks/                   # useAuth, useDashboardStats
│   │   ├── pages/                   # 12 Initial Application Pages (Dashboard + Shells)
│   │   ├── services/                # api.ts, authService.ts, dashboardService.ts
│   │   ├── types/                   # auth.ts, dashboard.ts, navigation.ts
│   │   ├── utils/                   # storage.ts, formatters.ts
│   │   ├── styles/                  # index.css (Tailwind & custom design tokens)
│   │   ├── App.tsx                  # Protected router tree
│   │   └── main.tsx                 # Entry mount
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── deps.py              # JWT token and role authorization dependencies
│   │   │   └── v1/
│   │   │       ├── api.py           # Combined API router
│   │   │       └── endpoints/       # auth.py, health.py, dashboard.py
│   │   ├── core/
│   │   │   ├── config.py            # Pydantic BaseSettings (.env reader)
│   │   │   └── security.py          # Bcrypt hashing & PyJWT tokens
│   │   ├── database/
│   │   │   ├── base.py              # DeclarativeBase
│   │   │   └── session.py           # Engine & SessionLocal with auto SQLite fallback
│   │   ├── models/
│   │   │   └── user.py              # Part 1 User model (id, email, password, role, etc.)
│   │   ├── schemas/                 # Pydantic validation schemas
│   │   ├── services/
│   │   │   └── seed.py              # Database initialization & default user creation
│   │   └── main.py                  # FastAPI instance, CORS, error handlers, /api/health
│   ├── tests/                       # Pytest test suite (100% passing)
│   ├── requirements.txt
│   ├── .env.example
│   ├── .env
│   ├── main.py
│   └── run.py                       # Launch helper (seeds DB & starts uvicorn)
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DATABASE_SCHEMA.md
│   └── API_REFERENCE.md
├── .gitignore
└── README.md
```

---

## 7. Prerequisites

1. **Node.js**: v18.0.0 or later (v24.19.0 tested and verified).
2. **Python**: v3.10 or later (Python 3.11.9 tested and verified).
3. **PostgreSQL** *(Optional for dev)*: PostgreSQL 14+ on port 5432. If not running, CivicTrack automatically falls back to an embedded SQLite dev database (`civictrack_dev.db`).

---

## 8. Frontend Setup & Run Commands

```powershell
# 1. Navigate to frontend directory
cd C:\ATMIYA\frontend

# 2. Dependencies are already installed in frontend/node_modules
# (To reinstall if needed: npm install)

# 3. Build verification
npm run build

# 4. Start frontend development server
npm run dev
```

The frontend will be available at: **`http://localhost:5173`**

---

## 9. Backend Setup & Run Commands

```powershell
# 1. Navigate to backend directory
cd C:\ATMIYA\backend

# 2. Install dependencies (if setting up fresh environment)
"C:\Users\DC\AppData\Local\Programs\Python\Python311\Scripts\pip.exe" install -r requirements.txt

# 3. Seed initial database and test accounts
"C:\Users\DC\AppData\Local\Programs\Python\Python311\python.exe" -m app.services.seed

# 4. Run automated test suite
"C:\Users\DC\AppData\Local\Programs\Python\Python311\python.exe" -m pytest -v

# 5. Start FastAPI development server
"C:\Users\DC\AppData\Local\Programs\Python\Python311\python.exe" run.py
```

The backend server will run on: **`http://localhost:8000`**  
- **Interactive Swagger Docs**: `http://localhost:8000/docs`  
- **Alternative ReDoc**: `http://localhost:8000/redoc`  
- **Required Health Check**: `http://localhost:8000/api/health`

---

## 10. PostgreSQL Configuration Steps

When ready to connect to production PostgreSQL:
1. Install PostgreSQL 15+ and start the service:
   ```powershell
   net start postgresql-x64-15
   ```
2. Create database in psql:
   ```sql
   CREATE DATABASE civictrack_db;
   CREATE USER civictrack_user WITH ENCRYPTED PASSWORD 'YourSecurePassword123';
   GRANT ALL PRIVILEGES ON DATABASE civictrack_db TO civictrack_user;
   ```
3. Update `C:\ATMIYA\backend\.env`:
   ```ini
   DATABASE_URL="postgresql://civictrack_user:YourSecurePassword123@localhost:5432/civictrack_db"
   ENABLE_SQLITE_FALLBACK=False
   ```
4. Re-run `python -m app.services.seed`.

---

## 11. Initial Seed Accounts

| Role | Name | Official Email | Default Password |
|---|---|---|---|
| **Admin** | Dr. Rajesh Patel (Municipal Commissioner) | `admin@civictrack.amc.gov.in` | `CivicTrack@Admin2026` |
| **Officer** | Alisha Nicholls (Fleet Operations Officer) | `officer@civictrack.amc.gov.in` | `CivicTrack@2026` |
| **Driver** | Mahesh V. Parmar (Senior Sanitation Driver) | `driver@civictrack.amc.gov.in` | `Driver@2026` |

*(Note: The login page also features one-click role selector pills for rapid evaluation).*

---

## 12. Verification & Test Results

### Backend Automated Test Suite (`pytest -v`)
- `tests/test_auth.py::test_login_success` -> **PASSED**
- `tests/test_auth.py::test_login_invalid_password` -> **PASSED**
- `tests/test_auth.py::test_protected_me_endpoint` -> **PASSED**
- `tests/test_auth.py::test_protected_me_unauthorized` -> **PASSED**
- `tests/test_dashboard.py::test_dashboard_stats` -> **PASSED**
- `tests/test_dashboard.py::test_dashboard_period_filters` -> **PASSED**
- `tests/test_health.py::test_required_api_health_endpoint` -> **PASSED**
- `tests/test_health.py::test_v1_health_endpoint` -> **PASSED**

**Overall Result**: 8 passed in 1.23s (100% pass rate).

### Frontend Compilation (`npm run build`)
- TypeScript compiler (`tsc`): 0 errors.
- Vite production bundle: Generated in 7.20s (`dist/assets/index-*.js`, `dist/assets/index-*.css`).

---

## 13. Part 1 Status & Known Boundaries

### Completed in Part 1
- Full brand identity, SVG vector logo, and design tokens inspired by Pinterest references.
- Centered 2-column login experience matching Reference 1.
- Royal blue pill sidebar, top header, calendar widget, and responsive layout matching Reference 2.
- Dashboard with all 6 summary statistics, utilization gauge, ward progress bars, live vehicle table, and municipal alerts.
- Interactive time period filter (`Today`, `This Week`, `This Month`) altering displayed counts.
- FastAPI backend architecture with JWT authentication, role guards, user model, seed script, and health check.
- All 12 application route shells properly registered.

### Scheduled for Part 2 & Part 3 (Not in Part 1)
- Vehicle master table CRUD (Part 2).
- Live interactive GPS GIS Map with Leaflet / OpenStreetMap (Part 2).
- Ward geofence boundary coordinates and polygon enforcement (Part 2).
- Shift dispatching and duty assignment forms (Part 2).
- Fuel logging with camera OCR (Part 3).
- Workshop maintenance schedule and breakdown dispatch (Part 3).

