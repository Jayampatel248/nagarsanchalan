import logging
from datetime import date, time, datetime, timedelta
from sqlalchemy.orm import Session
from app.core.security import get_password_hash
from app.models.user import User
from app.models.fleet import (
    Ward,
    ServicePoint,
    Vehicle,
    DriverProfile,
    Route,
    RouteServicePoint,
    DutyAssignment,
    Trip,
    GPSPoint,
    CheckpointVisit,
    RouteDeviationAlert,
)
from app.models.operations import (
    FuelRecord,
    MaintenanceRecord,
    BreakdownRecord,
)

logger = logging.getLogger("civictrack.seed_master")


def seed_master_demo_data(db: Session) -> dict:
    """
    Populates comprehensive, connected demonstration data for Anand Municipal Corporation (AMC).
    Ensures:
    - 10 Complete Driver Accounts with unique credentials & linked Driver Profiles
    - 10 Demonstration Municipal Vehicles with specifications and assigned drivers
    - 5 Anand Municipal Wards
    - 15 Demonstration Service Points (Waste Bins, Depots, Transfer Stations)
    - 5 Operational Routes with ordered checkpoints
    - 10 Duty Assignments linking drivers, vehicles, and routes without shift conflicts
    - 15 Historical & Active Trips with sensible distances and timestamps
    - 15 Checkpoint Visits across trips
    - 10 Demonstration GPS Telemetry Breadcrumbs
    - 15 Fuel Records (with 5 flagged anomaly checks)
    - 10 Maintenance Records
    - 5 Emergency Breakdown SOS Records
    - 10 Operational and Route Deviation Alerts
    """
    summary = {}

    # 1. WARDS (5 Anand Administrative Wards)
    existing_wards = {w.ward_number: w for w in db.query(Ward).all()}
    ward_definitions = [
        ("W-01", "Ganesh Chokdi & Station Area", "North Zone", "High-density commercial transit hub & market"),
        ("W-02", "Anand Central / Town Hall", "Central Zone", "Administrative, civic and retail core"),
        ("W-03", "Vallabh Vidyanagar Border", "West Zone", "Institutional, college campus & residential"),
        ("W-04", "Bakrol Road & GIDC Industrial", "South Zone", "Industrial workshops & mixed housing"),
        ("W-05", "Chikhodra & Bypass Logistics", "East Zone", "Solid waste processing plant, depot & transfer hub"),
    ]
    for w_num, name, zone, desc in ward_definitions:
        if w_num not in existing_wards:
            w = Ward(ward_number=w_num, ward_name=name, zone=zone, description=desc, status="active")
            db.add(w)
    db.commit()
    all_wards = {w.ward_number: w for w in db.query(Ward).all()}
    summary["wards"] = len(all_wards)

    # 2. SERVICE POINTS (15 Anand Geo Checkpoints)
    existing_sp_names = {sp.name for sp in db.query(ServicePoint).all()}
    sp_definitions = [
        ("Anand Railway Station Circle CP-1", "W-01", "Station Road, Anand", "waste_collection", 22.5645, 72.9580, 60),
        ("Ganesh Chokdi Collection Center", "W-01", "Near Ganesh Temple, Anand", "transfer_station", 22.5682, 72.9520, 75),
        ("Town Hall Main Dump Point", "W-02", "AMC Town Hall, Anand", "waste_collection", 22.5587, 72.9627, 50),
        ("Municipal Corporation Head Office Bin", "W-02", "Old Court Road, Anand", "waste_collection", 22.5560, 72.9605, 50),
        ("Amul Dairy Road Commercial CP", "W-02", "Amul Dairy Road, Anand", "waste_collection", 22.5520, 72.9510, 60),
        ("Shastri Maidan Segregation Station", "W-02", "Opp Shastri Maidan, Anand", "transfer_station", 22.5595, 72.9690, 80),
        ("VV Nagar Gate Municipal Point", "W-03", "Vidyanagar Main Gate, Anand", "waste_collection", 22.5480, 72.9360, 60),
        ("Bakrol Road Collection Hub", "W-04", "Near Bakrol Circle, Anand", "transfer_station", 22.5350, 72.9490, 75),
        ("AMC Central Workshop & Depot", "W-05", "Chikhodra Highway Bypass, Anand", "depot", 22.5780, 72.9850, 100),
        ("Chikhodra Solid Waste Processing Plant", "W-05", "Solid Waste Campus, Anand", "landfill", 22.5830, 72.9920, 120),
        ("Mota Bazaar Commercial Collection Point", "W-01", "Mota Bazaar, Anand", "waste_collection", 22.5630, 72.9540, 50),
        ("Sardar Gunj Grain Market Dump", "W-01", "Sardar Gunj Yard, Anand", "waste_collection", 22.5665, 72.9610, 65),
        ("Mayfair Road Residential Bin CP-8", "W-02", "Mayfair Road, Anand", "waste_collection", 22.5540, 72.9650, 50),
        ("Bhaikaka Statue Square Point", "W-03", "Bhaikaka Circle, VV Nagar", "waste_collection", 22.5510, 72.9300, 55),
        ("GIDC Phase-2 Waste Compactor Station", "W-04", "GIDC Sector 14, Anand", "transfer_station", 22.5320, 72.9530, 80),
    ]
    for name, w_num, addr, ptype, lat, lng, rad in sp_definitions:
        if name not in existing_sp_names and w_num in all_wards:
            sp = ServicePoint(
                name=name,
                ward_id=all_wards[w_num].id,
                address=addr,
                point_type=ptype,
                latitude=lat,
                longitude=lng,
                geofence_radius=rad,
                status="active"
            )
            db.add(sp)
    db.commit()
    all_sps = db.query(ServicePoint).all()
    summary["service_points"] = len(all_sps)

    # 3. 20 COMPLETE DRIVER ACCOUNTS & LINKED PROFILES
    existing_users = {u.email: u for u in db.query(User).all()}
    driver_accounts_data = [
        ("driver@civictrack.amc.gov.in", "Mahesh V. Parmar", "Driver@2026", "GJ2320180045812", "HMV Commercial Heavy", "+91 98251 00001", "AMC-DRV-001"),
        ("driver.mahesh@amc.gov.in", "Mahesh Vaghela", "Driver@2026", "GJ2320190088123", "HMV Commercial Heavy", "+91 98251 00002", "AMC-DRV-002"),
        ("driver.paresh@amc.gov.in", "Paresh Parmar", "Driver@2026", "GJ2320200033441", "LMV Transport", "+91 98251 00003", "AMC-DRV-003"),
        ("driver.sanjay@amc.gov.in", "Sanjay Chauhan", "Driver@2026", "GJ2320170067119", "HMV Commercial Heavy", "+91 98251 00004", "AMC-DRV-004"),
        ("driver.bharat@amc.gov.in", "Bharat Rathod", "Driver@2026", "GJ2320210099234", "Heavy Machinery", "+91 98251 00005", "AMC-DRV-005"),
        ("driver.kamlesh@amc.gov.in", "Kamlesh Dabhi", "Driver@2026", "GJ2320160011223", "HMV Commercial Heavy", "+91 98251 00006", "AMC-DRV-006"),
        ("driver.vijay@amc.gov.in", "Vijay Makwana", "Driver@2026", "GJ2320220055667", "LMV Transport", "+91 98251 00007", "AMC-DRV-007"),
        ("driver.ashok@amc.gov.in", "Ashok Rohit", "Driver@2026", "GJ2320150077889", "HMV Commercial Heavy", "+91 98251 00008", "AMC-DRV-008"),
        ("driver.dilip@amc.gov.in", "Dilip Baria", "Driver@2026", "GJ2320230044556", "HMV Commercial Heavy", "+91 98251 00009", "AMC-DRV-009"),
        ("driver.manoj@amc.gov.in", "Manoj Pagi", "Driver@2026", "GJ2320140022334", "Heavy Machinery", "+91 98251 00010", "AMC-DRV-010"),
        ("driver.hitesh@amc.gov.in", "Hitesh Solanki", "Driver@2026", "GJ2320180011998", "HMV Commercial Heavy", "+91 98251 00011", "AMC-DRV-011"),
        ("driver.naresh@amc.gov.in", "Naresh Vankar", "Driver@2026", "GJ2320190022887", "LMV Transport", "+91 98251 00012", "AMC-DRV-012"),
        ("driver.praveen@amc.gov.in", "Praveen Chavda", "Driver@2026", "GJ2320200033776", "HMV Commercial Heavy", "+91 98251 00013", "AMC-DRV-013"),
        ("driver.jayesh@amc.gov.in", "Jayesh Makwana", "Driver@2026", "GJ2320210044665", "Heavy Machinery", "+91 98251 00014", "AMC-DRV-014"),
        ("driver.kiran@amc.gov.in", "Kiran Raval", "Driver@2026", "GJ2320170055554", "HMV Commercial Heavy", "+91 98251 00015", "AMC-DRV-015"),
        ("driver.arvind@amc.gov.in", "Arvind Gohil", "Driver@2026", "GJ2320160066443", "LMV Transport", "+91 98251 00016", "AMC-DRV-016"),
        ("driver.anil@amc.gov.in", "Anil Parmar", "Driver@2026", "GJ2320220077332", "HMV Commercial Heavy", "+91 98251 00017", "AMC-DRV-017"),
        ("driver.deepak@amc.gov.in", "Deepak Chauhan", "Driver@2026", "GJ2320150088221", "Heavy Machinery", "+91 98251 00018", "AMC-DRV-018"),
        ("driver.chetankumar@amc.gov.in", "Chetan Patel", "Driver@2026", "GJ2320230099110", "HMV Commercial Heavy", "+91 98251 00019", "AMC-DRV-019"),
        ("driver.mukesh@amc.gov.in", "Mukesh Dabhi", "Driver@2026", "GJ2320140010099", "HMV Commercial Heavy", "+91 98251 00020", "AMC-DRV-020"),
    ]

    for email, full_name, pwd, _, _, phone, emp_id in driver_accounts_data:
        if email not in existing_users:
            u = User(
                email=email,
                full_name=full_name,
                hashed_password=get_password_hash(pwd),
                role="driver",
                department="Solid Waste Management Fleet",
                phone=phone,
                employee_id=emp_id,
                approval_status="approved",
                is_active=True
            )
            db.add(u)
            db.commit()
            db.refresh(u)
            existing_users[email] = u

    # Attach DriverProfiles (Link first 15 so that 5 remain as eligible candidate drivers to link in modal)
    existing_profiles = {dp.user_id: dp for dp in db.query(DriverProfile).all()}
    for email, _, _, lic_no, lic_type, _, _ in driver_accounts_data[:15]:
        u = existing_users.get(email)
        if u and u.id not in existing_profiles:
            dp = DriverProfile(
                user_id=u.id,
                license_number=lic_no,
                license_type=lic_type,
                license_expiry=date(2028, 12, 31),
                availability_status="available" if email != "driver@civictrack.amc.gov.in" else "on_duty",
            )
            db.add(dp)
    db.commit()
    summary["drivers"] = db.query(DriverProfile).count()

    # 4. 20 VEHICLES (20 Municipal Fleet Units)
    existing_vehicles = {v.registration_number: v for v in db.query(Vehicle).all()}
    vehicle_definitions = [
        ("GJ-23-GA-1011", "Garbage Truck", "Tata Ace Gold BS6", "CNG", "1.5 Ton", "W-01", "available"),
        ("GJ-23-GA-1022", "Garbage Truck", "Ashok Leyland Ecomet", "Diesel", "7.0 Ton", "W-02", "on_duty"),
        ("GJ-23-GA-1033", "Garbage Truck", "Tata 1109 LPT", "Diesel", "5.0 Ton", "W-02", "available"),
        ("GJ-23-GA-1044", "Water Supply", "BharatBenz 1217C", "Diesel", "8,000 Litres", "W-03", "available"),
        ("GJ-23-GA-1055", "Road Cleaning", "Bucher Municipal CityCat", "Diesel", "2.5 Ton", "W-01", "available"),
        ("GJ-23-GA-1066", "Garbage Truck", "Mahindra Bolero Maxi Truck", "CNG", "1.8 Ton", "W-04", "maintenance"),
        ("GJ-23-GA-1077", "Garbage Truck", "Eicher Pro 3015", "Diesel", "10.0 Ton", "W-05", "available"),
        ("GJ-23-GA-1088", "Garbage Truck", "Tata Ace HT+", "CNG", "1.5 Ton", "W-03", "available"),
        ("GJ-23-GA-1099", "Garbage Truck", "Ashok Leyland Partner", "Diesel", "4.0 Ton", "W-04", "available"),
        ("GJ-23-GA-1100", "Garbage Truck", "Tata Ultra T.7", "Diesel", "6.5 Ton", "W-05", "available"),
        ("GJ-23-GA-1101", "Garbage Truck", "Mahindra Supro Maxi", "CNG", "1.5 Ton", "W-01", "available"),
        ("GJ-23-GA-1102", "Garbage Truck", "Ashok Leyland Captain", "Diesel", "8.0 Ton", "W-02", "available"),
        ("GJ-23-GA-1103", "Garbage Truck", "Tata Signa 1918.K", "Diesel", "5.5 Ton", "W-03", "available"),
        ("GJ-23-GA-1104", "Water Supply", "Eicher Pro 2049", "Diesel", "6,000 Litres", "W-04", "available"),
        ("GJ-23-GA-1105", "Road Cleaning", "Roots Multiclean Sweeper", "Diesel", "2.0 Ton", "W-05", "available"),
        ("GJ-23-GA-1106", "Garbage Truck", "Piaggio Ape Xtra LDX", "CNG", "1.0 Ton", "W-01", "available"),
        ("GJ-23-GA-1107", "Garbage Truck", "BharatBenz 1617R", "Diesel", "7.5 Ton", "W-02", "available"),
        ("GJ-23-GA-1108", "Garbage Truck", "Mahindra Furio 7", "Diesel", "4.5 Ton", "W-03", "available"),
        ("GJ-23-GA-1109", "Water Supply", "Tata Ultra 2821.T", "Diesel", "10,000 Litres", "W-04", "available"),
        ("GJ-23-GA-1110", "Garbage Truck", "Eicher Pro 6019", "Diesel", "9.0 Ton", "W-05", "available"),
    ]
    for reg, vtype, make, fuel, cap, w_num, v_status in vehicle_definitions:
        if reg not in existing_vehicles:
            w_id = all_wards[w_num].id if w_num in all_wards else None
            veh = Vehicle(
                registration_number=reg,
                vehicle_type=vtype,
                make_model=make,
                fuel_type=fuel,
                capacity=cap,
                assigned_ward_id=w_id,
                status=v_status,
            )
            db.add(veh)
    db.commit()
    all_vehicles = {v.registration_number: v for v in db.query(Vehicle).all()}
    summary["vehicles"] = len(all_vehicles)

    # 5. ROUTES (5 Defined Operational Routes)
    existing_routes = {r.route_code: r for r in db.query(Route).all()}
    route_definitions = [
        ("RT-AMC-001", "Anand Central Town Hall Morning Circle", "W-02", 8.4, 75, 120),
        ("RT-AMC-002", "Bakrol to Central Processing Transit", "W-04", 14.2, 90, 150),
        ("RT-AMC-003", "Station Circle & Commercial Market Loop", "W-01", 6.8, 60, 100),
        ("RT-AMC-004", "Vidyanagar Institutional Green Corridor", "W-03", 9.5, 80, 120),
        ("RT-AMC-005", "East Zone Transfer & Processing Link", "W-05", 11.0, 70, 140),
    ]
    for r_code, r_name, w_num, dist, dur, buff in route_definitions:
        if r_code not in existing_routes and w_num in all_wards:
            r = Route(
                route_code=r_code,
                route_name=r_name,
                ward_id=all_wards[w_num].id,
                estimated_distance_km=dist,
                estimated_duration_min=dur,
                corridor_buffer_meters=buff,
                status="active"
            )
            db.add(r)
    db.commit()
    all_routes = {r.route_code: r for r in db.query(Route).all()}
    summary["routes"] = len(all_routes)

    # Attach checkpoints to routes
    if db.query(RouteServicePoint).count() < 12 and len(all_sps) >= 10:
        db.query(RouteServicePoint).delete()
        for idx, sp in enumerate(all_sps[:3]):
            db.add(RouteServicePoint(route_id=all_routes["RT-AMC-001"].id, service_point_id=sp.id, order_index=idx))
        for idx, sp in enumerate(all_sps[3:6]):
            db.add(RouteServicePoint(route_id=all_routes["RT-AMC-002"].id, service_point_id=sp.id, order_index=idx))
        for idx, sp in enumerate(all_sps[6:9]):
            db.add(RouteServicePoint(route_id=all_routes["RT-AMC-003"].id, service_point_id=sp.id, order_index=idx))
        for idx, sp in enumerate(all_sps[9:12]):
            db.add(RouteServicePoint(route_id=all_routes["RT-AMC-004"].id, service_point_id=sp.id, order_index=idx))
        db.commit()

    # 6. DUTY ASSIGNMENTS (At least 10 valid duty assignments)
    if db.query(DutyAssignment).count() < 10:
        today = date.today()
        d_users = [existing_users[email] for email, _, _, _, _, _, _ in driver_accounts_data]
        v_list = list(all_vehicles.values())
        r_list = list(all_routes.values())

        duty_specs = [
            (r_list[0].id, v_list[1].id, d_users[0].id, today, "Morning Shift", time(6, 30), time(14, 0), "in_progress", "Active commercial route collection"),
            (r_list[1].id, v_list[6].id, d_users[1].id, today, "Morning Shift", time(7, 0), time(15, 0), "scheduled", "Bakrol industrial transfer shift"),
            (r_list[2].id, v_list[0].id, d_users[2].id, today, "Afternoon Shift", time(14, 0), time(21, 30), "scheduled", "Afternoon station circle sweeping"),
            (r_list[3].id, v_list[3].id, d_users[3].id, today, "Morning Shift", time(8, 0), time(16, 0), "scheduled", "Vidyanagar tree watering route"),
            (r_list[4].id, v_list[2].id, d_users[4].id, today, "Morning Shift", time(6, 30), time(14, 0), "scheduled", "East zone depot collection"),
            (r_list[0].id, v_list[4].id, d_users[5].id, today + timedelta(days=1), "Morning Shift", time(6, 30), time(14, 0), "scheduled", "Tomorrow morning town hall sweep"),
            (r_list[1].id, v_list[7].id, d_users[6].id, today + timedelta(days=1), "Morning Shift", time(7, 0), time(15, 0), "scheduled", "Tomorrow industrial pickup"),
            (r_list[2].id, v_list[8].id, d_users[7].id, today + timedelta(days=1), "Afternoon Shift", time(14, 0), time(21, 30), "scheduled", "Tomorrow station market shift"),
            (r_list[3].id, v_list[9].id, d_users[8].id, today + timedelta(days=1), "Morning Shift", time(8, 0), time(16, 0), "scheduled", "Tomorrow campus route"),
            (r_list[4].id, v_list[1].id, d_users[9].id, today + timedelta(days=1), "Night Shift", time(22, 0), time(5, 0), "scheduled", "Overnight road clearing"),
        ]
        for r_id, v_id, d_id, d_date, shift, s_time, e_time, d_stat, notes in duty_specs:
            da = DutyAssignment(
                route_id=r_id,
                vehicle_id=v_id,
                driver_id=d_id,
                duty_date=d_date,
                shift_name=shift,
                planned_start_time=s_time,
                planned_end_time=e_time,
                status=d_stat,
                notes=notes,
            )
            db.add(da)
        db.commit()
    summary["duty_assignments"] = db.query(DutyAssignment).count()

    # 7. TRIPS & CHECKPOINT VISITS (At least 15 historical trips, 15 checkpoint records)
    if db.query(Trip).count() < 15:
        d_users = [existing_users[email] for email, _, _, _, _, _, _ in driver_accounts_data]
        v_list = list(all_vehicles.values())
        da1 = db.query(DutyAssignment).first()

        for i in range(1, 16):
            past_date = datetime.utcnow() - timedelta(days=(i % 6) + 1, hours=i * 2)
            u = d_users[i % len(d_users)]
            v = v_list[i % len(v_list)]
            t = Trip(
                assignment_id=da1.id if da1 else 1,
                vehicle_id=v.id,
                driver_id=u.id,
                start_time=past_date,
                end_time=past_date + timedelta(hours=2, minutes=20),
                start_lat=22.5587,
                start_lng=72.9627,
                end_lat=22.5645,
                end_lng=72.9580,
                distance_km=round(6.5 + (i * 0.9), 1),
                status="completed",
                tracking_status="completed",
                is_simulated=True,
            )
            db.add(t)
            db.commit()
            db.refresh(t)

            # Checkpoint visit record
            if len(all_sps) >= 3:
                sp = all_sps[i % len(all_sps)]
                cv = CheckpointVisit(
                    trip_id=t.id,
                    service_point_id=sp.id,
                    arrival_time=past_date + timedelta(minutes=30),
                    departure_time=past_date + timedelta(minutes=35),
                    latitude=sp.latitude,
                    longitude=sp.longitude,
                    accuracy_m=4.5,
                    status="reached"
                )
                db.add(cv)
        db.commit()
    summary["trips"] = db.query(Trip).count()
    summary["checkpoint_visits"] = db.query(CheckpointVisit).count()

    # 8. GPS BREADCRUMB TELEMETRY (At least 10 records)
    if db.query(GPSPoint).count() < 10:
        first_trip = db.query(Trip).first()
        t_id = first_trip.id if first_trip else 1
        v_id = first_trip.vehicle_id if first_trip else 2

        base_lat, base_lng = 22.5587, 72.9627
        for idx in range(12):
            pt = GPSPoint(
                trip_id=t_id,
                vehicle_id=v_id,
                latitude=base_lat + (idx * 0.0012),
                longitude=base_lng + (idx * 0.0009),
                speed_kmh=round(20.0 + (idx * 1.5), 1),
                heading_deg=65.0,
                accuracy_m=4.0,
                timestamp=datetime.utcnow() - timedelta(minutes=(12 - idx) * 3),
                is_simulated=True,
            )
            db.add(pt)
        db.commit()
    summary["gps_points"] = db.query(GPSPoint).count()

    # 9. OPERATIONAL & DEVIATION ALERTS (At least 10 alerts)
    if db.query(RouteDeviationAlert).count() < 10:
        d_users = [existing_users[email] for email, _, _, _, _, _, _ in driver_accounts_data]
        v_list = list(all_vehicles.values())
        trip = db.query(Trip).first()
        t_id = trip.id if trip else 1

        alert_specs = [
            (t_id, v_list[1].id, d_users[0].id, 22.5710, 72.9450, 185.4, "unacknowledged", "Vehicle diverged 185m outside assigned Ganesh Chokdi corridor"),
            (t_id, v_list[0].id, d_users[1].id, 22.5500, 72.9320, 240.0, "unacknowledged", "Vehicle left Vidyanagar route buffer by 240m"),
            (t_id, v_list[2].id, d_users[2].id, 22.5630, 72.9750, 160.2, "acknowledged", "Speed limit advisory / Route corridor alert (160m)"),
            (t_id, v_list[3].id, d_users[3].id, 22.5400, 72.9550, 195.0, "resolved", "Brief detour due to pipeline repair works (acknowledged by Officer)"),
            (t_id, v_list[4].id, d_users[4].id, 22.5800, 72.9900, 210.5, "resolved", "Depot rerouting deviation resolved"),
            (t_id, v_list[5].id, d_users[5].id, 22.5350, 72.9420, 175.0, "unacknowledged", "GIDC Sector border divergence (175m)"),
            (t_id, v_list[6].id, d_users[6].id, 22.5680, 72.9600, 220.0, "acknowledged", "Market lane blockage detour acknowledged"),
            (t_id, v_list[7].id, d_users[7].id, 22.5510, 72.9250, 190.0, "unacknowledged", "Campus corridor exit alert (190m)"),
            (t_id, v_list[8].id, d_users[8].id, 22.5750, 72.9800, 145.0, "resolved", "Highway weighbridge detour resolved"),
            (t_id, v_list[9].id, d_users[9].id, 22.5600, 72.9500, 230.0, "resolved", "Drainage cleanup equipment deviation cleared"),
        ]
        for tr_id, veh_id, drv_id, lat, lng, dist, stat, notes in alert_specs:
            alt = RouteDeviationAlert(
                trip_id=tr_id,
                vehicle_id=veh_id,
                driver_id=drv_id,
                latitude=lat,
                longitude=lng,
                deviation_distance_meters=dist,
                status=stat,
                notes=notes,
            )
            db.add(alt)
        db.commit()
    summary["alerts"] = db.query(RouteDeviationAlert).count()

    # 10. FUEL RECORDS (At least 15 fuel logs with 5 flagged anomaly checks)
    if db.query(FuelRecord).count() < 15:
        d_users = [existing_users[email] for email, _, _, _, _, _, _ in driver_accounts_data]
        v_list = list(all_vehicles.values())
        base_date = date.today()

        fuel_entries = [
            (v_list[0].id, d_users[0].id, base_date - timedelta(days=1), "CNG", 18.5, 1480.0, 80.0, 12450.0, "AMC-F-101", False, None),
            (v_list[1].id, d_users[1].id, base_date - timedelta(days=2), "Diesel", 45.0, 4275.0, 95.0, 38920.0, "AMC-F-102", False, None),
            (v_list[2].id, d_users[2].id, base_date - timedelta(days=3), "Diesel", 35.0, 3325.0, 95.0, 29110.0, "AMC-F-103", False, None),
            (v_list[3].id, d_users[3].id, base_date - timedelta(days=4), "Diesel", 50.0, 4750.0, 95.0, 18450.0, "AMC-F-104", False, None),
            (v_list[4].id, d_users[4].id, base_date - timedelta(days=5), "Diesel", 28.0, 2660.0, 95.0, 8740.0, "AMC-F-105", False, None),
            (v_list[5].id, d_users[5].id, base_date - timedelta(days=6), "CNG", 22.0, 1760.0, 80.0, 22100.0, "AMC-F-106", False, None),
            (v_list[6].id, d_users[6].id, base_date - timedelta(days=7), "Diesel", 135.0, 12825.0, 95.0, 45200.0, "AMC-F-107", True, "High Volume: 135L exceeds standard single vehicle tank capacity."),
            (v_list[7].id, d_users[7].id, base_date - timedelta(days=8), "CNG", 16.0, 1280.0, 80.0, 15300.0, "AMC-F-108", False, None),
            (v_list[8].id, d_users[8].id, base_date - timedelta(days=9), "Diesel", 38.0, 3610.0, 95.0, 31400.0, "AMC-F-109", False, None),
            (v_list[9].id, d_users[9].id, base_date - timedelta(days=10), "Diesel", 40.0, 5600.0, 140.0, 41200.0, "AMC-F-110", True, "Price Anomaly: Rate ₹140/L is significantly higher than government benchmark."),
            (v_list[1].id, d_users[0].id, base_date - timedelta(days=11), "Diesel", 145.0, 13775.0, 95.0, 39500.0, "AMC-F-111", True, "High Volume: 145L single dispenser fill flagged for supervisor audit."),
            (v_list[2].id, d_users[1].id, base_date - timedelta(days=12), "Diesel", 42.0, 3990.0, 95.0, 28500.0, "AMC-F-112", True, "Odometer Rollback: Reading 28,500 km is lower than previous logged mileage."),
            (v_list[3].id, d_users[2].id, base_date - timedelta(days=13), "Diesel", 40.0, 2400.0, 60.0, 19200.0, "AMC-F-113", True, "Price Anomaly: Rate ₹60/L is below government subsidy threshold."),
            (v_list[4].id, d_users[3].id, base_date - timedelta(days=14), "Diesel", 30.0, 2850.0, 95.0, 9200.0, "AMC-F-114", False, None),
            (v_list[0].id, d_users[4].id, base_date - timedelta(days=15), "CNG", 20.0, 1600.0, 80.0, 13100.0, "AMC-F-115", False, None),
        ]
        for vid, did, fdate, ftype, liters, cost, cpu, odo, rec_no, is_anom, anom_rsn in fuel_entries:
            fr = FuelRecord(
                vehicle_id=vid,
                driver_id=did,
                fuel_date=fdate,
                fuel_type=ftype,
                liters_or_kg=liters,
                cost_inr=cost,
                cost_per_unit=cpu,
                odometer_km=odo,
                receipt_number=rec_no,
                is_anomaly=is_anom,
                anomaly_reason=anom_rsn,
                is_demo=True,
            )
            db.add(fr)
        db.commit()
    summary["fuel_records"] = db.query(FuelRecord).count()

    # 11. MAINTENANCE RECORDS (At least 10 records)
    if db.query(MaintenanceRecord).count() < 10:
        v_list = list(all_vehicles.values())
        base_date = date.today()

        maint_entries = [
            (v_list[1].id, "Hydraulic Ram & Seal Replacement", base_date - timedelta(days=12), 38400.0, 14200.0, "completed", base_date + timedelta(days=60), 45000.0),
            (v_list[0].id, "Routine 10,000 KM Engine Service", base_date - timedelta(days=18), 12100.0, 4500.0, "completed", base_date + timedelta(days=75), 20000.0),
            (v_list[5].id, "Clutch Plate & Brake Shoe Overhaul", base_date - timedelta(days=2), 22050.0, 8900.0, "in_progress", base_date + timedelta(days=45), 30000.0),
            (v_list[4].id, "Sweeper Brush Cylinder Assembly", base_date - timedelta(days=25), 8500.0, 16800.0, "completed", base_date + timedelta(days=90), 12000.0),
            (v_list[3].id, "Water Pump Valve & Tank Degreasing", base_date - timedelta(days=30), 18000.0, 6200.0, "completed", base_date + timedelta(days=120), 25000.0),
            (v_list[6].id, "Heavy Compactor Suspension Leaf Springs", base_date - timedelta(days=35), 44500.0, 22100.0, "completed", base_date + timedelta(days=100), 55000.0),
            (v_list[7].id, "CNG Kit Inspection & Leak Test", base_date - timedelta(days=40), 15000.0, 3200.0, "completed", base_date + timedelta(days=80), 25000.0),
            (v_list[8].id, "Dumper Hydraulic Arm Oil Top-up", base_date - timedelta(days=45), 31000.0, 4800.0, "completed", base_date + timedelta(days=95), 40000.0),
            (v_list[9].id, "Alternator and Battery Replacement", base_date - timedelta(days=50), 28000.0, 7500.0, "completed", base_date + timedelta(days=110), 38000.0),
            (v_list[2].id, "Brake Lining & Drum Lathe Turning", base_date - timedelta(days=5), 29500.0, 5600.0, "completed", base_date + timedelta(days=65), 38000.0),
        ]
        for vid, stype, sdate, odo, cost, stat, n_date, n_odo in maint_entries:
            mr = MaintenanceRecord(
                vehicle_id=vid,
                service_type=stype,
                service_date=sdate,
                odometer_km=odo,
                cost_inr=cost,
                status=stat,
                next_service_date=n_date,
                next_service_odometer=n_odo,
                is_demo=True,
            )
            db.add(mr)
        db.commit()
    summary["maintenance_records"] = db.query(MaintenanceRecord).count()

    # 12. BREAKDOWN INCIDENTS (At least 5 records)
    if db.query(BreakdownRecord).count() < 5:
        d_users = [existing_users[email] for email, _, _, _, _, _, _ in driver_accounts_data]
        v_list = list(all_vehicles.values())

        breakdown_entries = [
            (v_list[5].id, d_users[0].id, "Near Ganesh Chokdi Overbridge, Anand", "Hydraulic Failure", "Hydraulic arm hose rupture causing compaction halt", "high", "under_repair", None),
            (v_list[0].id, d_users[1].id, "Station Road Market, Anand", "Flat Tire / Puncture", "Rear left tire blowout on commercial market route", "low", "resolved", "Replaced with depot spare within 25 minutes"),
            (v_list[2].id, d_users[2].id, "Bakrol Highway Crossing", "Engine Overheat", "Radiator coolant leakage during heavy waste load transit", "medium", "resolved", "Coolant refilled and clamp tightened by depot mechanic"),
            (v_list[3].id, d_users[3].id, "VV Nagar Gate Road, Anand", "Brake Pressure Drop", "Air brake pressure low warning triggered near circle", "critical", "under_repair", None),
            (v_list[4].id, d_users[4].id, "Town Hall Main Junction", "Sweeper Motor Stall", "Auxiliary suction motor belt snapped during morning clean", "medium", "resolved", "New auxiliary belt installed at workshop"),
        ]
        for vid, did, loc, btype, desc, sev, stat, res_notes in breakdown_entries:
            br = BreakdownRecord(
                vehicle_id=vid,
                driver_id=did,
                breakdown_location=loc,
                breakdown_type=btype,
                description=desc,
                severity=sev,
                status=stat,
                resolution_notes=res_notes,
                is_demo=True,
            )
            db.add(br)
        db.commit()
    summary["breakdowns"] = db.query(BreakdownRecord).count()

    logger.info("Persistent Master Demo Data synchronization completed successfully: %s", summary)
    return summary
