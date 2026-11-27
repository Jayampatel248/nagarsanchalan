import logging
from datetime import date, time, datetime
from sqlalchemy.orm import Session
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
)

logger = logging.getLogger("civictrack.seed_part2")


def seed_part2_data(db: Session) -> None:
    """
    Seeds initial Anand Municipal Corporation operational data:
    - 5 Anand Municipal Wards (Ganesh Chokdi, Station Road, Town Hall, Bakrol, Anand Central)
    - 12 Real-world Anand GPS Service Points / Checkpoints
    - 8 Municipal Vehicles (Compactor, Garbage Tipper, Dumper Placer, Water Tanker)
    - 4 Driver Profiles linked to existing approved drivers
    - 3 Scheduled Routes with Checkpoints
    - Sample Active Duty Assignment and In-Progress Trip for Anand Live Map
    """
    # 1. Seed Wards
    if db.query(Ward).count() == 0:
        wards = [
            Ward(ward_number="W-01", ward_name="Ganesh Chokdi & Station Area", zone="North Zone", description="High-density commercial transit hub", status="active"),
            Ward(ward_number="W-02", ward_name="Anand Central / Town Hall", zone="Central Zone", description="Administrative, civic and retail core", status="active"),
            Ward(ward_number="W-03", ward_name="Vallabh Vidyanagar Border", zone="West Zone", description="Institutional & university residential corridor", status="active"),
            Ward(ward_number="W-04", ward_name="Bakrol Road & GIDC", zone="South Zone", description="Industrial and mixed residential zone", status="active"),
            Ward(ward_number="W-05", ward_name="Chikhodra & Bypass Depot", zone="East Zone", description="Logistics depot & municipal waste processing", status="active"),
        ]
        db.add_all(wards)
        db.commit()
        logger.info("Seeded 5 Anand Municipal Wards.")

    w1 = db.query(Ward).filter(Ward.ward_number == "W-01").first()
    w2 = db.query(Ward).filter(Ward.ward_number == "W-02").first()
    w3 = db.query(Ward).filter(Ward.ward_number == "W-03").first()
    w4 = db.query(Ward).filter(Ward.ward_number == "W-04").first()
    w5 = db.query(Ward).filter(Ward.ward_number == "W-05").first()

    # 2. Seed Service Points (Anand, Gujarat Real Coordinates around 22.5587, 72.9627)
    if db.query(ServicePoint).count() == 0 and w1 and w2:
        service_points = [
            ServicePoint(name="Anand Railway Station Circle CP-1", ward_id=w1.id, address="Station Road, Anand", point_type="waste_collection", latitude=22.5645, longitude=72.9580, geofence_radius=60, status="active"),
            ServicePoint(name="Ganesh Chokdi Collection Center", ward_id=w1.id, address="Near Ganesh Temple, Anand", point_type="transfer_station", latitude=22.5682, longitude=72.9520, geofence_radius=75, status="active"),
            ServicePoint(name="Town Hall Main Dump Point", ward_id=w2.id, address="AMC Town Hall, Anand", point_type="waste_collection", latitude=22.5587, longitude=72.9627, geofence_radius=50, status="active"),
            ServicePoint(name="Municipal Corporation Head Office Bin", ward_id=w2.id, address="Old Court Road, Anand", point_type="waste_collection", latitude=22.5560, longitude=72.9605, geofence_radius=50, status="active"),
            ServicePoint(name="Amul Dairy Road Commercial CP", ward_id=w2.id, address="Amul Dairy Road, Anand", point_type="waste_collection", latitude=22.5520, longitude=72.9510, geofence_radius=60, status="active"),
            ServicePoint(name="Shastri Maidan Segregation Station", ward_id=w2.id, address="Opp Shastri Maidan, Anand", point_type="transfer_station", latitude=22.5595, longitude=72.9690, geofence_radius=80, status="active"),
            ServicePoint(name="VV Nagar Gate Municipal Point", ward_id=w3.id, address="Vidyanagar Main Gate, Anand", point_type="waste_collection", latitude=22.5480, longitude=72.9360, geofence_radius=60, status="active"),
            ServicePoint(name="Bakrol Road Collection Hub", ward_id=w4.id, address="Near Bakrol Circle, Anand", point_type="transfer_station", latitude=22.5350, longitude=72.9490, geofence_radius=75, status="active"),
            ServicePoint(name="AMC Central Workshop & Depot", ward_id=w5.id, address="Chikhodra Highway Bypass, Anand", point_type="depot", latitude=22.5780, longitude=72.9850, geofence_radius=100, status="active"),
            ServicePoint(name="Chikhodra Solid Waste Processing Plant", ward_id=w5.id, address="Solid Waste Campus, Anand", point_type="landfill", latitude=22.5830, longitude=72.9920, geofence_radius=120, status="active"),
        ]
        db.add_all(service_points)
        db.commit()
        logger.info("Seeded 10 Anand Municipal Service Points & Depots.")

    # 3. Seed Vehicles
    if db.query(Vehicle).count() == 0 and w1 and w2 and w5:
        vehicles = [
            Vehicle(registration_number="GJ-23-GA-1011", vehicle_type="Garbage Truck", make_model="Tata Ace Gold BS6", fuel_type="CNG", capacity="1.5 Ton", assigned_ward_id=w1.id, status="available"),
            Vehicle(registration_number="GJ-23-GA-1022", vehicle_type="Garbage Truck", make_model="Ashok Leyland Ecomet", fuel_type="Diesel", capacity="7.0 Ton", assigned_ward_id=w2.id, status="on_duty"),
            Vehicle(registration_number="GJ-23-GA-1033", vehicle_type="Garbage Truck", make_model="Tata 1109 LPT", fuel_type="Diesel", capacity="5.0 Ton", assigned_ward_id=w2.id, status="available"),
            Vehicle(registration_number="GJ-23-GA-1044", vehicle_type="Water Supply", make_model="BharatBenz 1217C", fuel_type="Diesel", capacity="8,000 Litres", assigned_ward_id=w3.id, status="available"),
            Vehicle(registration_number="GJ-23-GA-1055", vehicle_type="Road Cleaning", make_model="Bucher Municipal CityCat", fuel_type="Diesel", capacity="2.5 Ton", assigned_ward_id=w1.id, status="available"),
            Vehicle(registration_number="GJ-23-GA-1066", vehicle_type="Garbage Truck", make_model="Mahindra Bolero Maxi Truck", fuel_type="CNG", capacity="1.8 Ton", assigned_ward_id=w4.id, status="maintenance"),
            Vehicle(registration_number="GJ-23-GA-1077", vehicle_type="Garbage Truck", make_model="Eicher Pro 3015", fuel_type="Diesel", capacity="10.0 Ton", assigned_ward_id=w5.id, status="available"),
        ]
        db.add_all(vehicles)
        db.commit()
        logger.info("Seeded 7 Anand Municipal Fleet Vehicles.")

    # 4. Link Driver Profiles
    driver_user = db.query(User).filter(User.email == "driver@civictrack.amc.gov.in").first()
    v_compactor = db.query(Vehicle).filter(Vehicle.registration_number == "GJ-23-GA-1022").first()
    if driver_user and db.query(DriverProfile).filter(DriverProfile.user_id == driver_user.id).count() == 0:
        dp = DriverProfile(
            user_id=driver_user.id,
            license_number="GJ2320180045812",
            license_type="HMV Commercial Heavy",
            license_expiry=date(2028, 6, 30),
            availability_status="on_duty",
            assigned_vehicle_id=v_compactor.id if v_compactor else None,
        )
        db.add(dp)
        if v_compactor:
            v_compactor.active_driver_id = driver_user.id
        db.commit()
        logger.info("Linked Driver Profile for driver@civictrack.amc.gov.in.")

    # 5. Seed Routes
    if db.query(Route).count() == 0 and w2:
        r1 = Route(
            route_name="Anand Central Town Hall Morning Circle",
            route_code="RT-AMC-001",
            ward_id=w2.id,
            description="Daily morning solid waste collection connecting Station, Town Hall, and Maidan",
            estimated_distance_km=8.4,
            estimated_duration_min=75,
            corridor_buffer_meters=120,
            status="active",
        )
        r2 = Route(
            route_name="Bakrol to Central Processing Transit",
            route_code="RT-AMC-002",
            ward_id=w4.id if w4 else w2.id,
            description="Transfer of municipal compactor load to Chikhodra waste plant",
            estimated_distance_km=14.2,
            estimated_duration_min=90,
            corridor_buffer_meters=150,
            status="active",
        )
        db.add_all([r1, r2])
        db.commit()

        # Link checkpoints to Route 1
        sp_station = db.query(ServicePoint).filter(ServicePoint.name.like("%Station%")).first()
        sp_townhall = db.query(ServicePoint).filter(ServicePoint.name.like("%Town Hall%")).first()
        sp_maidan = db.query(ServicePoint).filter(ServicePoint.name.like("%Shastri%")).first()
        
        checkpoints_to_link = [sp for sp in [sp_station, sp_townhall, sp_maidan] if sp is not None]
        for idx, sp in enumerate(checkpoints_to_link):
            rsp = RouteServicePoint(route_id=r1.id, service_point_id=sp.id, order_index=idx)
            db.add(rsp)
        db.commit()
        logger.info("Seeded Routes and Checkpoint links.")

    # 6. Seed Sample Active Assignment & In-Progress Trip for Live Map
    r1 = db.query(Route).filter(Route.route_code == "RT-AMC-001").first()
    if driver_user and v_compactor and r1 and db.query(DutyAssignment).count() == 0:
        today = date.today()
        assignment = DutyAssignment(
            route_id=r1.id,
            vehicle_id=v_compactor.id,
            driver_id=driver_user.id,
            duty_date=today,
            shift_name="Morning Shift",
            planned_start_time=time(6, 30),
            planned_end_time=time(14, 0),
            status="in_progress",
            notes="Regular commercial route collection.",
        )
        db.add(assignment)
        db.commit()

        # Create active trip
        trip = Trip(
            assignment_id=assignment.id,
            vehicle_id=v_compactor.id,
            driver_id=driver_user.id,
            start_time=datetime.utcnow(),
            start_lat=22.5587,
            start_lng=72.9627,
            distance_km=3.2,
            status="in_progress",
            tracking_status="active",
            is_simulated=True,
        )
        db.add(trip)
        db.commit()

        # Add initial GPS point at Anand Town Hall
        gps1 = GPSPoint(
            trip_id=trip.id,
            vehicle_id=v_compactor.id,
            latitude=22.5587,
            longitude=72.9627,
            speed_kmh=24.5,
            heading_deg=85.0,
            accuracy_m=4.2,
            is_simulated=True,
        )
        gps2 = GPSPoint(
            trip_id=trip.id,
            vehicle_id=v_compactor.id,
            latitude=22.5601,
            longitude=72.9650,
            speed_kmh=22.0,
            heading_deg=70.0,
            accuracy_m=3.8,
            is_simulated=True,
        )
        db.add_all([gps1, gps2])
        db.commit()
        logger.info("Seeded Active Duty Assignment, Trip, and GPS breadcrumbs for Anand.")

