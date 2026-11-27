# CivicTrack Architecture Documentation

**Project**: CivicTrack – Smart Municipal Fleet Management System  
**Tagline**: Smarter Tracking. Smarter Cities.  
**Target Organization**: Anand Municipal Corporation (AMC), Gujarat, India  
**Team**: ATMIYA  
**Competition**: Seva First Innovation Challenge (SFIC) Gujarat 2026 (PS000169)  

---

## 1. High-Level Architecture

CivicTrack uses a decoupled, modern client-server architecture designed for municipal vehicle operations across urban local bodies in Gujarat:

```
+-------------------------------------------------------------------------+
|                              CLIENT TIER                                |
|  React 18 + TypeScript + Vite + Tailwind CSS + Lucide Icons             |
|  - Role-aware UI (Admin, Fleet Operations Officer, Driver)              |
|  - Responsive layout (Pill sidebar, top header, status widgets)         |
|  - Real-time telemetry visualization, filter bars & alert feeds         |
+-------------------------------------------------------------------------+
                                    |
                                    | REST / JSON (JWT Bearer Auth)
                                    v
+-------------------------------------------------------------------------+
|                             API GATEWAY                                 |
|  FastAPI (Python 3.11) + Uvicorn ASGI Server                            |
|  - Route Versioning (/api/v1/...)                                       |
|  - CORS Security Policy                                                 |
|  - OAuth2 Password Bearer & PyJWT Verification                          |
|  - Centralized Exception & Request Validation Handling                  |
+-------------------------------------------------------------------------+
                                    |
            +-----------------------+-----------------------+
            |                                               |
            v                                               v
+-----------------------+                       +-----------------------+
|  AUTHENTICATION & RBAC|                       |  TELEMETRY & FLEET    |
|  - Bcrypt Hashing     |                       |  - Summary Statistics |
|  - User Service       |                       |  - Vehicle Activity   |
|  - Session Life-cycle |                       |  - Alerts & Incident  |
+-----------------------+                       +-----------------------+
                                    |
                                    | SQLAlchemy 2.0 ORM
                                    v
+-------------------------------------------------------------------------+
|                            DATABASE TIER                                |
|  PostgreSQL 15+ (Production)                                            |
|  - Core User Identity & Role Table (Part 1 Active)                      |
|  - Extensible foreign-key relations ready for Parts 2 & 3:             |
|    Vehicles, Drivers, Wards, Checkpoints, Trips, Fuel, Maintenance     |
|  - Automated SQLite dev fallback if PostgreSQL service is offline       |
+-------------------------------------------------------------------------+
```

---

## 2. Frontend Structure (`frontend/src/`)

- **`assets/`**: Static brand identity vectors and logo assets.
- **`components/common/`**: Atomic components (`Logo`, `BrandBadge`, `Button`, `Input`, `Card`, `StatCard`, `Badge`).
- **`components/layout/`**: Application shell (`Sidebar`, `TopHeader`, `Breadcrumb`, `UserProfileWidget`, `AppLayout`).
- **`components/dashboard/`**: Specialized dashboard widgets (`WelcomeBanner`, `SummaryMetrics`, `StatusDistributionChart`, `FleetUtilizationMeter`, `RecentVehicleActivity`, `RecentAlerts`, `QuickActions`, `DateFilterBar`).
- **`components/feedback/`**: System feedback (`EmptyState`, `LoadingSpinner`, `NoticeBanner`).
- **`context/`**: `AuthContext.tsx` providing reactive user state, token persistence, and role helpers.
- **`hooks/`**: Custom hooks (`useAuth`, `useDashboardStats`).
- **`pages/`**: All 12 application pages and route views.
- **`services/`**: API abstraction (`api.ts`, `authService.ts`, `dashboardService.ts`).
- **`types/`**: Strict TypeScript interfaces (`auth.ts`, `dashboard.ts`, `navigation.ts`).
- **`utils/`**: Safe storage wrappers and date formatters.

---

## 3. Backend Structure (`backend/app/`)

- **`api/v1/endpoints/`**:
  - `auth.py`: User authentication, password verification, JWT issue, `/me` profile.
  - `health.py`: `GET /api/health` system monitoring endpoint.
  - `dashboard.py`: Telemetry data generator with period-sensitive filters (`today`, `week`, `month`).
- **`core/`**: Pydantic `Settings` with `.env` loader, JWT token generation, bcrypt password hashing.
- **`database/`**: SQLAlchemy declarative `Base`, engine configuration, session maker with `get_db` dependency.
- **`models/`**: SQLAlchemy data models (`User`).
- **`schemas/`**: Pydantic validation schemas (`UserCreate`, `UserResponse`, `Token`, `DashboardDataResponse`).
- **`services/`**: Database seed script for initial Administrator and Fleet Officer provisioning.

---

## 4. Phased Development Roadmap

- **Part 1 (Current)**: Foundation, Brand Identity, UI/UX, Design System, Responsive Dashboard, Authentication & User Model.
- **Part 2 (Next)**: Vehicle Master CRUD, Driver Directory, Live GPS Map (Leaflet/GIS), Ward Geofencing, Shift Dispatch, Trip Monitoring.
- **Part 3**: Fuel Anomaly Tracking, Receipt / Odometer OCR, Breakdown SOS & Replacement Dispatch, Analytics & Municipal PDF Exports.

