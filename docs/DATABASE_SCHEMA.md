# CivicTrack Database Schema Specification

**System**: CivicTrack  
**Target Municipality**: Anand Municipal Corporation (AMC)  
**Database**: PostgreSQL (with SQLite development fallback)  
**ORM**: SQLAlchemy 2.0  

---

## 1. Active Schema: Part 1 Foundation

### Table: `users`
Stores system accounts, municipal designations, credentials, and access control roles.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `INTEGER` | PRIMARY KEY, AUTO_INCREMENT | Unique identifier |
| `full_name` | `VARCHAR(150)` | NOT NULL | Full official name of officer or driver |
| `email` | `VARCHAR(255)` | UNIQUE, NOT NULL, INDEXED | Municipal email address (used for login) |
| `hashed_password` | `VARCHAR(255)` | NOT NULL | Passlib bcrypt salted hash |
| `role` | `VARCHAR(50)` | NOT NULL, DEFAULT 'officer' | Role enum: `'admin'`, `'officer'`, `'driver'` |
| `department` | `VARCHAR(150)` | NULLABLE | AMC division (e.g. Solid Waste Management) |
| `is_active` | `BOOLEAN` | NOT NULL, DEFAULT TRUE | Account state |
| `created_at` | `TIMESTAMP WITH TZ` | NOT NULL, DEFAULT NOW() | Record creation timestamp |
| `updated_at` | `TIMESTAMP WITH TZ` | NOT NULL, DEFAULT NOW() | Last update timestamp |

---

## 2. Planned Schema Extensions: Part 2 & Part 3

The following schema entities have been architecturally planned and will be integrated with foreign keys during the subsequent phases:

### Part 2 Relational Entities
- **`vehicles`**: `id`, `registration_no`, `chassis_no`, `type` (`tipper`, `sweeper`, `tanker`, `dumper`, `van`), `fuel_type`, `capacity_tons`, `depot_ward_id`, `status` (`active`, `available`, `maintenance`), `current_odometer_km`.
- **`drivers`**: `id`, `user_id` (FK -> `users.id`), `license_no`, `license_expiry`, `emergency_phone`, `blood_group`, `assigned_vehicle_id` (FK -> `vehicles.id`), `is_on_duty`.
- **`wards`**: `id`, `ward_no`, `name`, `boundary_geojson`, `supervisor_user_id` (FK -> `users.id`).
- **`service_points`**: `id`, `ward_id` (FK -> `wards.id`), `name`, `latitude`, `longitude`, `point_type` (`bin`, `dump_yard`, `commercial_hub`).
- **`duty_assignments`**: `id`, `vehicle_id` (FK -> `vehicles.id`), `driver_id` (FK -> `drivers.id`), `ward_id` (FK -> `wards.id`), `shift_date`, `shift_type` (`morning`, `evening`, `night`), `status`.
- **`trips`**: `id`, `duty_assignment_id` (FK), `start_time`, `end_time`, `start_odometer`, `end_odometer`, `total_distance_km`, `status` (`in_progress`, `completed`, `cancelled`).
- **`gps_points`**: `id`, `vehicle_id` (FK), `trip_id` (FK), `latitude`, `longitude`, `speed_kmh`, `recorded_at`.
- **`checkpoints`**: `id`, `trip_id` (FK), `service_point_id` (FK), `verified_at`, `status` (`visited`, `missed`, `delayed`).
- **`alerts`**: `id`, `vehicle_id` (FK), `alert_type` (`deviation`, `overspeed`, `geofence`, `sos`), `severity` (`critical`, `warning`, `info`), `description`, `created_at`, `resolved_at`, `resolved_by`.

### Part 3 Relational Entities
- **`fuel_logs`**: `id`, `vehicle_id` (FK), `driver_id` (FK), `odometer_km`, `fuel_liters`, `fuel_cost_inr`, `petrol_pump_name`, `receipt_image_path`, `odometer_image_path`, `is_anomaly_detected`, `logged_at`.
- **`maintenance_records`**: `id`, `vehicle_id` (FK), `service_type` (`routine`, `breakdown`, `tire`, `hydraulic`), `workshop_name`, `cost_inr`, `start_date`, `end_date`, `status`.
- **`breakdown_reports`**: `id`, `vehicle_id` (FK), `trip_id` (FK), `breakdown_location`, `issue_description`, `replacement_vehicle_id` (FK), `reported_at`.

