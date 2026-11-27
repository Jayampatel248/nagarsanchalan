// Anand City Municipal Corporation (AMC) - 7 PROPOSED FLEET SERVICE WARDS
// Dedicated 3-Vehicle Fleet Model: Exactly 3 Vehicles per Ward:
// 1. Garbage Truck (Waste Collection & Compaction)
// 2. Water Supply (Municipal Water Tanker)
// 3. Road Cleaning (Mechanical Street Sweeper & Washing) - STRICT EARLY MORNING (04:00 - 07:00) to avoid disturbing city traffic.

export interface WardArea {
  id: string;
  name: string;
  area_type: 'Residential' | 'Commercial Market' | 'Industrial Zone' | 'Institutional';
  bins_count: number;
  shift: 'morning' | 'evening' | 'both';
  road_coverage: string;
}

export interface WardRoute {
  id: string;
  name: string;
  service_type: 'Road Cleaning' | 'Garbage Truck' | 'Water Supply';
  shift: 'early_morning' | 'morning' | 'evening';
  timing: string;
  estimated_distance_km: number;
  assigned_vehicle_reg: string;
  route_corridor: string;
  traffic_note?: string;
}

export interface WardVehicle {
  registration_number: string;
  type: 'Garbage Truck' | 'Water Supply' | 'Road Cleaning';
  model: string;
  operating_window: string;
  icon_label: string;
}

export interface AnandWard {
  id: number;
  ward_number: string;
  ward_name: string;
  gujarati_name?: string;
  size: 'big' | 'medium' | 'small';
  color: string; // Exact color from concept map
  center: [number, number]; // [lat, lng] for label marker / centering
  boundary_polygon: [number, number][]; // Contiguous polygon boundary vertices [lat, lng]
  vehicle_quota: number; // Exactly 3 vehicles per ward
  allocated_vehicles: string[];
  vehicle_details: WardVehicle[];
  areas: WardArea[];
  road_corridors: string[]; // Completely enclosed road corridors
  shared_boundary_roads: string[]; // Boundary roads with single route ownership
  morning_routes: WardRoute[]; // Includes early-morning road cleaning & morning runs
  evening_routes: WardRoute[]; // Secondary garbage & water runs
}

export const INITIAL_ANAND_CITY_WARDS: AnandWard[] = [
  // 01: Bakrol north
  {
    id: 1,
    ward_number: 'AMC-W01',
    ward_name: '01: Bakrol north',
    gujarati_name: '૦૧: બાકરોલ ઉત્તર',
    size: 'medium',
    color: '#5b8cb9', // Slate/Steel Blue
    center: [22.5800, 72.9220],
    boundary_polygon: [
      [22.5680, 72.8920],
      [22.5850, 72.8980],
      [22.5960, 72.9150],
      [22.6020, 72.9340],
      [22.6000, 72.9430],
      [22.5850, 72.9460],
      [22.5650, 72.9350],
      [22.5660, 72.9150],
      [22.5680, 72.8920],
    ],
    vehicle_quota: 3,
    allocated_vehicles: ['GJ-23-GT-01', 'GJ-23-WS-01', 'GJ-23-RC-01'],
    vehicle_details: [
      { registration_number: 'GJ-23-GT-01', type: 'Garbage Truck', model: 'Tata 1109 Garbage Truck', operating_window: '07:00 - 13:30 / 16:30 - 21:00', icon_label: 'Garbage Truck' },
      { registration_number: 'GJ-23-WS-01', type: 'Water Supply', model: 'Ashok Leyland 6000L Water Tanker', operating_window: '06:00 - 12:00 / 14:30 - 19:00', icon_label: 'Water Supply' },
      { registration_number: 'GJ-23-RC-01', type: 'Road Cleaning', model: 'Dulevo 6000 Vacuum Street Sweeper', operating_window: '04:00 - 07:00 (Pre-Dawn Traffic Free)', icon_label: 'Road Cleaning (Early Morning)' },
    ],
    road_corridors: [
      'Bakrol-Vadtal Road (Complete)',
      'Bakrol Gamdi Internal Ring',
      'Lambhvel North Approach Corridor',
      'Bakrol Village Gaamthan Arterial Road',
    ],
    shared_boundary_roads: [
      'Bakrol-Vidyanagar Road (Owner: Ward 01 Pre-Dawn Sweeper)',
      'State Highway 75 North Junction (Owner: Ward 01 Early Route)',
    ],
    areas: [
      { id: 'a1-1', name: 'Bakrol Old Gaam & Pol', area_type: 'Residential', bins_count: 24, shift: 'morning', road_coverage: '100% Enclosed' },
      { id: 'a1-2', name: 'Bakrol-Vadtal Road Sector', area_type: 'Residential', bins_count: 18, shift: 'morning', road_coverage: '100% Enclosed' },
      { id: 'a1-3', name: 'Bakrol Industrial Edge & Godowns', area_type: 'Industrial Zone', bins_count: 16, shift: 'evening', road_coverage: '100% Enclosed' },
      { id: 'a1-4', name: 'Lambhvel North Overbridge Link', area_type: 'Commercial Market', bins_count: 20, shift: 'both', road_coverage: '100% Enclosed' },
    ],
    morning_routes: [
      { id: 'r1-rc', name: 'Bakrol Arterial Pre-Dawn Road Cleaning', service_type: 'Road Cleaning', shift: 'early_morning', timing: '04:00 - 07:00', estimated_distance_km: 9.5, assigned_vehicle_reg: 'GJ-23-RC-01', route_corridor: 'Bakrol-Vadtal Road & Gaamthan Rings', traffic_note: 'Early Morning Run: Complete before 07:00 AM to eliminate traffic disturbance.' },
      { id: 'r1-gt', name: 'Bakrol Door-to-Door Garbage Collection', service_type: 'Garbage Truck', shift: 'morning', timing: '07:00 - 13:30', estimated_distance_km: 7.2, assigned_vehicle_reg: 'GJ-23-GT-01', route_corridor: 'Old Gaam, Pols & Residential Societies' },
      { id: 'r1-ws', name: 'Bakrol North Municipal Water Supply', service_type: 'Water Supply', shift: 'morning', timing: '06:00 - 11:30', estimated_distance_km: 6.0, assigned_vehicle_reg: 'GJ-23-WS-01', route_corridor: 'Elevated Reservoirs & Residential Water Points' },
    ],
    evening_routes: [
      { id: 'r1-gt2', name: 'Bakrol Commercial Market Garbage Lift', service_type: 'Garbage Truck', shift: 'evening', timing: '16:00 - 21:00', estimated_distance_km: 5.8, assigned_vehicle_reg: 'GJ-23-GT-01', route_corridor: 'Market Shops & Junction Commercial Bays' },
      { id: 'r1-ws2', name: 'Bakrol Industrial Edge Water Supply Refill', service_type: 'Water Supply', shift: 'evening', timing: '15:00 - 19:30', estimated_distance_km: 5.2, assigned_vehicle_reg: 'GJ-23-WS-01', route_corridor: 'Warehousing & Semi-Urban Distribution' },
    ],
  },

  // 02: Mota Bazaar • VV Nagar • Karamsad
  {
    id: 2,
    ward_number: 'AMC-W02',
    ward_name: '02: Mota Bazaar • VV Nagar • Karamsad',
    gujarati_name: '૦૨: મોટા બજાર • વલ્લભ વિદ્યાનગર • કરમસદ',
    size: 'big',
    color: '#c99a5e', // Warm Sand / Tan
    center: [22.5520, 72.9150],
    boundary_polygon: [
      [22.5420, 72.8750],
      [22.5550, 72.8820],
      [22.5680, 72.8920],
      [22.5660, 72.9150],
      [22.5650, 72.9350],
      [22.5580, 72.9480],
      [22.5510, 72.9550],
      [22.5470, 72.9480],
      [22.5410, 72.9400],
      [22.5420, 72.9150],
      [22.5400, 72.8900],
      [22.5380, 72.8800],
      [22.5420, 72.8750],
    ],
    vehicle_quota: 3,
    allocated_vehicles: ['GJ-23-GT-02', 'GJ-23-WS-02', 'GJ-23-RC-02'],
    vehicle_details: [
      { registration_number: 'GJ-23-GT-02', type: 'Garbage Truck', model: 'Eicher Pro 3014 Garbage Tipper', operating_window: '07:00 - 13:30 / 16:30 - 21:30', icon_label: 'Garbage Truck' },
      { registration_number: 'GJ-23-WS-02', type: 'Water Supply', model: 'Tata LPT 1613 8000L Water Tanker', operating_window: '06:00 - 12:00 / 14:30 - 19:30', icon_label: 'Water Supply' },
      { registration_number: 'GJ-23-RC-02', type: 'Road Cleaning', model: 'Bucher CityCat Mechanical Sweeper', operating_window: '04:00 - 07:00 (Pre-Dawn Traffic Free)', icon_label: 'Road Cleaning (Early Morning)' },
    ],
    road_corridors: [
      'Bhaikaka Statue Central Ring (Complete)',
      'Mota Bazaar Commercial Spine (Complete)',
      'Nana Bazaar Academic Avenue (Complete)',
      'Sardar Patel University University Road (Complete)',
      'Karamsad Heritage Road & Sardar Patel Memorial Corridor',
    ],
    shared_boundary_roads: [
      'Karamsad-Vidyanagar Road (Owner: Ward 02 Pre-Dawn Sweeper)',
      'Mota Bazaar Border Connector (Owner: Ward 02 Daily Sweep)',
    ],
    areas: [
      { id: 'a2-1', name: 'Mota Bazaar Commercial Market', area_type: 'Commercial Market', bins_count: 48, shift: 'both', road_coverage: '100% Enclosed' },
      { id: 'a2-2', name: 'Vallabh Vidyanagar SPU Campus Zone', area_type: 'Institutional', bins_count: 36, shift: 'morning', road_coverage: '100% Enclosed' },
      { id: 'a2-3', name: 'Karamsad Town & Sardar Smarak', area_type: 'Residential', bins_count: 32, shift: 'morning', road_coverage: '100% Enclosed' },
      { id: 'a2-4', name: 'Nana Bazaar & Student Hostels', area_type: 'Residential', bins_count: 28, shift: 'both', road_coverage: '100% Enclosed' },
      { id: 'a2-5', name: 'Bhaikaka Circle Commercial Sector', area_type: 'Commercial Market', bins_count: 30, shift: 'both', road_coverage: '100% Enclosed' },
    ],
    morning_routes: [
      { id: 'r2-rc', name: 'Mota Bazaar & University Road Pre-Dawn Road Cleaning', service_type: 'Road Cleaning', shift: 'early_morning', timing: '04:00 - 07:00', estimated_distance_km: 11.2, assigned_vehicle_reg: 'GJ-23-RC-02', route_corridor: 'Bhaikaka Circle, University Road & Karamsad Spine', traffic_note: 'Strict early-morning operation: Street vacuuming and high-pressure jetting before campus/market opening.' },
      { id: 'r2-gt', name: 'Vidyanagar & Karamsad Garbage Collection', service_type: 'Garbage Truck', shift: 'morning', timing: '07:00 - 13:30', estimated_distance_km: 8.8, assigned_vehicle_reg: 'GJ-23-GT-02', route_corridor: 'SPU Hostels, Residential Colonies & Gaamthan' },
      { id: 'r2-ws', name: 'Vidyanagar Academic & Urban Water Supply', service_type: 'Water Supply', shift: 'morning', timing: '06:00 - 11:30', estimated_distance_km: 7.5, assigned_vehicle_reg: 'GJ-23-WS-02', route_corridor: 'Student Hostels & Karamsad Colony Supply Points' },
    ],
    evening_routes: [
      { id: 'r2-gt2', name: 'Mota Bazaar Evening Vegetable & Retail Waste Lift', service_type: 'Garbage Truck', shift: 'evening', timing: '16:00 - 21:30', estimated_distance_km: 8.0, assigned_vehicle_reg: 'GJ-23-GT-02', route_corridor: 'Mota Bazaar Food Bays & High Street Shopping' },
      { id: 'r2-ws2', name: 'Bhaikaka Circle Evening Water Distribution', service_type: 'Water Supply', shift: 'evening', timing: '15:00 - 19:30', estimated_distance_km: 6.2, assigned_vehicle_reg: 'GJ-23-WS-02', route_corridor: 'Commercial Centers & Civic Dispensaries' },
    ],
  },

  // 03: Mogri
  {
    id: 3,
    ward_number: 'AMC-W03',
    ward_name: '03: Mogri',
    gujarati_name: '૦૩: મોગરી',
    size: 'medium',
    color: '#6fa864', // Leaf / Olive Green
    center: [22.5250, 72.9120],
    boundary_polygon: [
      [22.5380, 72.8800],
      [22.5400, 72.8900],
      [22.5420, 72.9150],
      [22.5410, 72.9400],
      [22.5320, 72.9420],
      [22.5200, 72.9380],
      [22.5050, 72.9360],
      [22.5060, 72.9120],
      [22.5080, 72.8950],
      [22.5250, 72.8820],
      [22.5380, 72.8800],
    ],
    vehicle_quota: 3,
    allocated_vehicles: ['GJ-23-GT-03', 'GJ-23-WS-03', 'GJ-23-RC-03'],
    vehicle_details: [
      { registration_number: 'GJ-23-GT-03', type: 'Garbage Truck', model: 'Tata 1109 Garbage Truck', operating_window: '07:00 - 13:30 / 16:30 - 21:00', icon_label: 'Garbage Truck' },
      { registration_number: 'GJ-23-WS-03', type: 'Water Supply', model: 'Ashok Leyland 6000L Water Tanker', operating_window: '06:00 - 12:00 / 14:30 - 19:00', icon_label: 'Water Supply' },
      { registration_number: 'GJ-23-RC-03', type: 'Road Cleaning', model: 'Kam-Avida Road Sweeper Truck', operating_window: '04:00 - 07:00 (Pre-Dawn Traffic Free)', icon_label: 'Road Cleaning (Early Morning)' },
    ],
    road_corridors: [
      'Mogri-Karamsad Road (Complete)',
      'Mogri Canal Road Corridor',
      'Neejanand Resort North Periphery Road',
      'Mogri Gaamthan Main Street',
    ],
    shared_boundary_roads: [
      'Mogri-Jitodia Canal Highway (Owner: Ward 03 Early Sweeper)',
    ],
    areas: [
      { id: 'a3-1', name: 'Mogri Gaam Gaamthan', area_type: 'Residential', bins_count: 26, shift: 'morning', road_coverage: '100% Enclosed' },
      { id: 'a3-2', name: 'Mogri Canal Residential Sector', area_type: 'Residential', bins_count: 22, shift: 'morning', road_coverage: '100% Enclosed' },
      { id: 'a3-3', name: 'Neejanand Approach Road Commercial Units', area_type: 'Commercial Market', bins_count: 18, shift: 'both', road_coverage: '100% Enclosed' },
      { id: 'a3-4', name: 'Mogri Agri-Warehousing Hub', area_type: 'Industrial Zone', bins_count: 15, shift: 'evening', road_coverage: '100% Enclosed' },
    ],
    morning_routes: [
      { id: 'r3-rc', name: 'Mogri Canal & Highway Pre-Dawn Road Cleaning', service_type: 'Road Cleaning', shift: 'early_morning', timing: '04:00 - 07:00', estimated_distance_km: 8.8, assigned_vehicle_reg: 'GJ-23-RC-03', route_corridor: 'Mogri Canal Bank Road & Karamsad Link', traffic_note: 'Quiet early hours sweeping to ensure zero rural/commuter congestion.' },
      { id: 'r3-gt', name: 'Mogri Gaamthan & Residential Waste Collection', service_type: 'Garbage Truck', shift: 'morning', timing: '07:00 - 13:30', estimated_distance_km: 6.8, assigned_vehicle_reg: 'GJ-23-GT-03', route_corridor: 'Village internal streets, housing colonies' },
      { id: 'r3-ws', name: 'Mogri Village Potable Water Supply', service_type: 'Water Supply', shift: 'morning', timing: '06:00 - 11:30', estimated_distance_km: 5.5, assigned_vehicle_reg: 'GJ-23-WS-03', route_corridor: 'Gaamthan water booths & residential tanks' },
    ],
    evening_routes: [
      { id: 'r3-gt2', name: 'Neejanand & Warehousing Commercial Waste Clearance', service_type: 'Garbage Truck', shift: 'evening', timing: '16:00 - 21:00', estimated_distance_km: 6.5, assigned_vehicle_reg: 'GJ-23-GT-03', route_corridor: 'Resort road, warehousing godowns' },
      { id: 'r3-ws2', name: 'Mogri Peripheral Water Tanker Delivery', service_type: 'Water Supply', shift: 'evening', timing: '15:00 - 19:30', estimated_distance_km: 5.0, assigned_vehicle_reg: 'GJ-23-WS-03', route_corridor: 'Outlying farmhouse settlements & dairy clusters' },
    ],
  },

  // 04: Anand central north
  {
    id: 4,
    ward_number: 'AMC-W04',
    ward_name: '04: Anand central north',
    gujarati_name: '૦૪: આણંદ મધ્ય ઉત્તર',
    size: 'big',
    color: '#9882ba', // Lavender Purple
    center: [22.5680, 72.9550],
    boundary_polygon: [
      [22.5650, 72.9350],
      [22.5850, 72.9460],
      [22.6000, 72.9430],
      [22.6050, 72.9480],
      [22.5950, 72.9680],
      [22.5800, 72.9650],
      [22.5600, 72.9750],
      [22.5530, 72.9650],
      [22.5510, 72.9550],
      [22.5580, 72.9480],
      [22.5650, 72.9350],
    ],
    vehicle_quota: 3,
    allocated_vehicles: ['GJ-23-GT-04', 'GJ-23-WS-04', 'GJ-23-RC-04'],
    vehicle_details: [
      { registration_number: 'GJ-23-GT-04', type: 'Garbage Truck', model: 'Eicher Pro 3015 Garbage Tipper', operating_window: '07:00 - 13:30 / 16:30 - 21:30', icon_label: 'Garbage Truck' },
      { registration_number: 'GJ-23-WS-04', type: 'Water Supply', model: 'Tata 1613 8000L Municipal Water Tanker', operating_window: '06:00 - 12:00 / 14:30 - 19:30', icon_label: 'Water Supply' },
      { registration_number: 'GJ-23-RC-04', type: 'Road Cleaning', model: 'Dulevo 6000 High-Speed Road Sweeper', operating_window: '04:00 - 07:00 (Pre-Dawn Traffic Free)', icon_label: 'Road Cleaning (Early Morning)' },
    ],
    road_corridors: [
      'Anand Town Hall - Tower Bazaar Arterial (Complete)',
      'Station Road Main Commercial Corridor (Complete)',
      'Collectorate & Court Complex Boulevard',
      'APMC Vegetable Market Link Road',
      'Old Bus Stand - Borsad Crossroads Spine',
    ],
    shared_boundary_roads: [
      'Station Road - Railway Circle (Owner: Ward 04 Pre-Dawn Deep Scrub)',
      'Tower Bazaar Arterial Ring (Owner: Ward 04 Early Morning Wash)',
    ],
    areas: [
      { id: 'a4-1', name: 'Anand Town Hall & Municipal HQ Sector', area_type: 'Institutional', bins_count: 38, shift: 'morning', road_coverage: '100% Enclosed' },
      { id: 'a4-2', name: 'Station Road & Railway Terminus Circle', area_type: 'Commercial Market', bins_count: 52, shift: 'both', road_coverage: '100% Enclosed' },
      { id: 'a4-3', name: 'Tower Bazaar & Old City Pols', area_type: 'Commercial Market', bins_count: 45, shift: 'both', road_coverage: '100% Enclosed' },
      { id: 'a4-4', name: 'APMC Market & Wholesale Mandi', area_type: 'Commercial Market', bins_count: 40, shift: 'both', road_coverage: '100% Enclosed' },
      { id: 'a4-5', name: 'Collector Office & Judiciary Complex', area_type: 'Institutional', bins_count: 24, shift: 'morning', road_coverage: '100% Enclosed' },
    ],
    morning_routes: [
      { id: 'r4-rc', name: 'Station Road & Tower Bazaar Pre-Dawn Road Cleaning', service_type: 'Road Cleaning', shift: 'early_morning', timing: '04:00 - 07:00', estimated_distance_km: 12.0, assigned_vehicle_reg: 'GJ-23-RC-04', route_corridor: 'Station Road, Overbridge, Tower Bazaar, Town Hall', traffic_note: 'CRITICAL TIMING: Central Anand high-density road wash completed before 07:00 AM rush hour.' },
      { id: 'r4-gt', name: 'Central Anand Old Pols & APMC Garbage Collection', service_type: 'Garbage Truck', shift: 'morning', timing: '07:00 - 13:30', estimated_distance_km: 9.0, assigned_vehicle_reg: 'GJ-23-GT-04', route_corridor: 'Tower Bazaar, APMC Mandi, Court Road' },
      { id: 'r4-ws', name: 'Central Commercial & Civic Water Supply', service_type: 'Water Supply', shift: 'morning', timing: '06:00 - 11:30', estimated_distance_km: 7.0, assigned_vehicle_reg: 'GJ-23-WS-04', route_corridor: 'Old Bus Stand, Railway Station Public Taps' },
    ],
    evening_routes: [
      { id: 'r4-gt2', name: 'Station Road & Night Market Heavy Waste Clearance', service_type: 'Garbage Truck', shift: 'evening', timing: '16:00 - 21:30', estimated_distance_km: 8.5, assigned_vehicle_reg: 'GJ-23-GT-04', route_corridor: 'APMC Market Loading Dock & Commercial Retail' },
      { id: 'r4-ws2', name: 'Old City Pols Evening Water Supply', service_type: 'Water Supply', shift: 'evening', timing: '15:00 - 19:30', estimated_distance_km: 6.0, assigned_vehicle_reg: 'GJ-23-WS-04', route_corridor: 'Interior Pol Standposts & Community Cisterns' },
    ],
  },

  // 05: Gamdi / north-east
  {
    id: 5,
    ward_number: 'AMC-W05',
    ward_name: '05: Gamdi / north-east',
    gujarati_name: '૦૫: ગામડી / ઉત્તર-પૂર્વ',
    size: 'medium',
    color: '#dd6868', // Salmon / Coral Red
    center: [22.5820, 72.9850],
    boundary_polygon: [
      [22.5600, 72.9750],
      [22.5800, 72.9650],
      [22.5950, 72.9680],
      [22.6050, 72.9480],
      [22.6100, 72.9850],
      [22.5950, 73.0100],
      [22.5850, 73.0220],
      [22.5680, 73.0080],
      [22.5600, 72.9950],
      [22.5580, 72.9850],
      [22.5600, 72.9750],
    ],
    vehicle_quota: 3,
    allocated_vehicles: ['GJ-23-GT-05', 'GJ-23-WS-05', 'GJ-23-RC-05'],
    vehicle_details: [
      { registration_number: 'GJ-23-GT-05', type: 'Garbage Truck', model: 'Tata 1109 Garbage Truck', operating_window: '07:00 - 13:30 / 16:30 - 21:00', icon_label: 'Garbage Truck' },
      { registration_number: 'GJ-23-WS-05', type: 'Water Supply', model: 'Ashok Leyland 6000L Water Tanker', operating_window: '06:00 - 12:00 / 14:30 - 19:00', icon_label: 'Water Supply' },
      { registration_number: 'GJ-23-RC-05', type: 'Road Cleaning', model: 'TPS Vacuum Road Sweeper', operating_window: '04:00 - 07:00 (Pre-Dawn Traffic Free)', icon_label: 'Road Cleaning (Early Morning)' },
    ],
    road_corridors: [
      'Gamdi Main Village Road (Complete)',
      'Gamdi Lake Periphery Road',
      'Chikhodra Link Highway Approach',
      'Amul Dairy Road North Industrial Link',
    ],
    shared_boundary_roads: [
      'Amul Dairy Road North Edge (Owner: Ward 05 Early Sweeper)',
      'Gamdi-Chikhodra Boundary Link (Owner: Ward 05 Early Route)',
    ],
    areas: [
      { id: 'a5-1', name: 'Gamdi Gam & Talav Periphery', area_type: 'Residential', bins_count: 30, shift: 'morning', road_coverage: '100% Enclosed' },
      { id: 'a5-2', name: 'Gamdi Extension New Townships', area_type: 'Residential', bins_count: 28, shift: 'morning', road_coverage: '100% Enclosed' },
      { id: 'a5-3', name: 'Chikhodra Approach Highway Link', area_type: 'Commercial Market', bins_count: 22, shift: 'both', road_coverage: '100% Enclosed' },
      { id: 'a5-4', name: 'North-East Cold Storage & Packaging Sector', area_type: 'Industrial Zone', bins_count: 20, shift: 'evening', road_coverage: '100% Enclosed' },
    ],
    morning_routes: [
      { id: 'r5-rc', name: 'Gamdi & Chikhodra Arterial Pre-Dawn Road Cleaning', service_type: 'Road Cleaning', shift: 'early_morning', timing: '04:00 - 07:00', estimated_distance_km: 9.2, assigned_vehicle_reg: 'GJ-23-RC-05', route_corridor: 'Gamdi Main Road, Lake Periphery & Chikhodra Link', traffic_note: 'Early-morning street sweeping done prior to commercial morning commuting.' },
      { id: 'r5-gt', name: 'Gamdi Gaam & Extension Garbage Collection', service_type: 'Garbage Truck', shift: 'morning', timing: '07:00 - 13:30', estimated_distance_km: 7.4, assigned_vehicle_reg: 'GJ-23-GT-05', route_corridor: 'Residential gaamthan, lakeshore societies' },
      { id: 'r5-ws', name: 'Gamdi Township Municipal Water Supply', service_type: 'Water Supply', shift: 'morning', timing: '06:00 - 11:30', estimated_distance_km: 6.2, assigned_vehicle_reg: 'GJ-23-WS-05', route_corridor: 'Gamdi overhead tanks & new residential blocks' },
    ],
    evening_routes: [
      { id: 'r5-gt2', name: 'NE Industrial Belt & Cold Storage Waste Cleanse', service_type: 'Garbage Truck', shift: 'evening', timing: '16:00 - 21:00', estimated_distance_km: 6.8, assigned_vehicle_reg: 'GJ-23-GT-05', route_corridor: 'Packaging plants, industrial loading docks' },
      { id: 'r5-ws2', name: 'Chikhodra Link Water Distribution Run', service_type: 'Water Supply', shift: 'evening', timing: '15:00 - 19:30', estimated_distance_km: 5.5, assigned_vehicle_reg: 'GJ-23-WS-05', route_corridor: 'Highway transit stops, periphery settlements' },
    ],
  },

  // 06: Jitodia
  {
    id: 6,
    ward_number: 'AMC-W06',
    ward_name: '06: Jitodia',
    gujarati_name: '૦૬: જીતોડીયા',
    size: 'small',
    color: '#4fa394', // Turquoise / Teal
    center: [22.5280, 72.9520],
    boundary_polygon: [
      [22.5410, 72.9400],
      [22.5470, 72.9480],
      [22.5510, 72.9550],
      [22.5450, 72.9600],
      [22.5320, 72.9620],
      [22.5150, 72.9640],
      [22.5050, 72.9660],
      [22.4950, 72.9520],
      [22.5050, 72.9360],
      [22.5200, 72.9380],
      [22.5320, 72.9420],
      [22.5410, 72.9400],
    ],
    vehicle_quota: 3,
    allocated_vehicles: ['GJ-23-GT-06', 'GJ-23-WS-06', 'GJ-23-RC-06'],
    vehicle_details: [
      { registration_number: 'GJ-23-GT-06', type: 'Garbage Truck', model: 'Tata 1109 Garbage Truck', operating_window: '07:00 - 13:30 / 16:30 - 21:00', icon_label: 'Garbage Truck' },
      { registration_number: 'GJ-23-WS-06', type: 'Water Supply', model: 'Ashok Leyland 6000L Water Tanker', operating_window: '06:00 - 12:00 / 14:30 - 19:00', icon_label: 'Water Supply' },
      { registration_number: 'GJ-23-RC-06', type: 'Road Cleaning', model: 'Bucher CityCat Sweeper', operating_window: '04:00 - 07:00 (Pre-Dawn Traffic Free)', icon_label: 'Road Cleaning (Early Morning)' },
    ],
    road_corridors: [
      'State Highway 75 Jitodia Spine (Complete)',
      'Jitodia Gaamthan Central Road',
      'Jitodia Bypass South Connecting Avenue',
      'Jitodia GIDC Southern Feeding Link',
    ],
    shared_boundary_roads: [
      'State Highway 75 South Stretch (Owner: Ward 06 Pre-Dawn Sweeper)',
      'Jitodia-Hadgood Connecting Road (Owner: Ward 06 Morning Route)',
    ],
    areas: [
      { id: 'a6-1', name: 'Jitodia Village Gaamthan', area_type: 'Residential', bins_count: 24, shift: 'morning', road_coverage: '100% Enclosed' },
      { id: 'a6-2', name: 'State Highway 75 Corridor Commercial Shops', area_type: 'Commercial Market', bins_count: 28, shift: 'both', road_coverage: '100% Enclosed' },
      { id: 'a6-3', name: 'Jitodia Bypass Residential Enclaves', area_type: 'Residential', bins_count: 20, shift: 'morning', road_coverage: '100% Enclosed' },
      { id: 'a6-4', name: 'South Highway Transport Dhabas & Service Stations', area_type: 'Commercial Market', bins_count: 18, shift: 'evening', road_coverage: '100% Enclosed' },
    ],
    morning_routes: [
      { id: 'r6-rc', name: 'State Highway 75 Corridor Pre-Dawn Road Cleaning', service_type: 'Road Cleaning', shift: 'early_morning', timing: '04:00 - 07:00', estimated_distance_km: 10.0, assigned_vehicle_reg: 'GJ-23-RC-06', route_corridor: 'SH-75 Highway Spine & Jitodia Bypass Avenue', traffic_note: 'Crucial highway sweep concluded before 07:00 AM heavy intercity traffic.' },
      { id: 'r6-gt', name: 'Jitodia Village & Enclaves Garbage Collection', service_type: 'Garbage Truck', shift: 'morning', timing: '07:00 - 13:30', estimated_distance_km: 6.8, assigned_vehicle_reg: 'GJ-23-GT-06', route_corridor: 'Gaamthan, residential pockets, bypass societies' },
      { id: 'r6-ws', name: 'Jitodia Municipal Water Supply Run', service_type: 'Water Supply', shift: 'morning', timing: '06:00 - 11:30', estimated_distance_km: 5.6, assigned_vehicle_reg: 'GJ-23-WS-06', route_corridor: 'Jitodia village water supply points' },
    ],
    evening_routes: [
      { id: 'r6-gt2', name: 'Highway Commercial Hub Night Waste Clearance', service_type: 'Garbage Truck', shift: 'evening', timing: '16:00 - 21:00', estimated_distance_km: 6.2, assigned_vehicle_reg: 'GJ-23-GT-06', route_corridor: 'Highway shopping complexes & dhabas' },
      { id: 'r6-ws2', name: 'Jitodia South Periphery Water Delivery', service_type: 'Water Supply', shift: 'evening', timing: '15:00 - 19:30', estimated_distance_km: 4.8, assigned_vehicle_reg: 'GJ-23-WS-06', route_corridor: 'Bypass enclaves & transit facilities' },
    ],
  },

  // 07: AAU • Hadgood
  {
    id: 7,
    ward_number: 'AMC-W07',
    ward_name: '07: AAU • Hadgood',
    gujarati_name: '૦૭: એ.એ.યુ. (કૃષિ યુનિવર્સિટી) • હડગુડ',
    size: 'big',
    color: '#db8251', // Terracotta Peach
    center: [22.5400, 72.9900],
    boundary_polygon: [
      [22.5600, 72.9750],
      [22.5580, 72.9850],
      [22.5600, 72.9950],
      [22.5680, 73.0080],
      [22.5500, 73.0250],
      [22.5400, 73.0380],
      [22.5200, 73.0250],
      [22.5020, 73.0100],
      [22.5050, 72.9850],
      [22.5050, 72.9660],
      [22.5150, 72.9640],
      [22.5320, 72.9620],
      [22.5450, 72.9600],
      [22.5510, 72.9550],
      [22.5530, 72.9650],
      [22.5600, 72.9750],
    ],
    vehicle_quota: 3,
    allocated_vehicles: ['GJ-23-GT-07', 'GJ-23-WS-07', 'GJ-23-RC-07'],
    vehicle_details: [
      { registration_number: 'GJ-23-GT-07', type: 'Garbage Truck', model: 'Eicher Pro 3015 Garbage Tipper', operating_window: '07:00 - 13:30 / 16:30 - 21:00', icon_label: 'Garbage Truck' },
      { registration_number: 'GJ-23-WS-07', type: 'Water Supply', model: 'Tata 1613 8000L Water Tanker', operating_window: '06:00 - 12:00 / 14:30 - 19:30', icon_label: 'Water Supply' },
      { registration_number: 'GJ-23-RC-07', type: 'Road Cleaning', model: 'Dulevo 6000 Mechanical Sweeper', operating_window: '04:00 - 07:00 (Pre-Dawn Traffic Free)', icon_label: 'Road Cleaning (Early Morning)' },
    ],
    road_corridors: [
      'Anand Agricultural University Campus Main Avenue (Complete)',
      'AAU Veterinary & Dairy Science Ring Road',
      'Hadgood Main Gaamthan Spine (Complete)',
      'Hadgood Railway Station Approach Road',
      'NDDB Periphery Avenue',
    ],
    shared_boundary_roads: [
      'Amul Dairy Road Eastern Link (Owner: Ward 07 Pre-Dawn Sweeper)',
      'Hadgood-Jitodia Connector (Owner: Ward 07 Morning Route)',
    ],
    areas: [
      { id: 'a7-1', name: 'Anand Agricultural University (AAU) Main Campus', area_type: 'Institutional', bins_count: 50, shift: 'morning', road_coverage: '100% Enclosed' },
      { id: 'a7-2', name: 'AAU Hostels, Staff Quarters & Research Farms', area_type: 'Residential', bins_count: 35, shift: 'morning', road_coverage: '100% Enclosed' },
      { id: 'a7-3', name: 'Hadgood Gaam Gaamthan', area_type: 'Residential', bins_count: 32, shift: 'morning', road_coverage: '100% Enclosed' },
      { id: 'a7-4', name: 'Hadgood Station Commercial Belt', area_type: 'Commercial Market', bins_count: 28, shift: 'both', road_coverage: '100% Enclosed' },
      { id: 'a7-5', name: 'NDDB & Agro-Processing Corridor', area_type: 'Industrial Zone', bins_count: 24, shift: 'both', road_coverage: '100% Enclosed' },
    ],
    morning_routes: [
      { id: 'r7-rc', name: 'AAU Campus & Hadgood Spine Pre-Dawn Road Cleaning', service_type: 'Road Cleaning', shift: 'early_morning', timing: '04:00 - 07:00', estimated_distance_km: 11.0, assigned_vehicle_reg: 'GJ-23-RC-07', route_corridor: 'AAU Main Avenues, Dairy Science Circle & Station Road', traffic_note: 'Completed pre-dawn before university classes and student foot traffic.' },
      { id: 'r7-gt', name: 'AAU Campus & Hadgood Village Garbage Collection', service_type: 'Garbage Truck', shift: 'morning', timing: '07:00 - 13:30', estimated_distance_km: 8.5, assigned_vehicle_reg: 'GJ-23-GT-07', route_corridor: 'Hostels, quarters, research farms & village pols' },
      { id: 'r7-ws', name: 'AAU & Hadgood Potable Water Supply Tanker', service_type: 'Water Supply', shift: 'morning', timing: '06:00 - 11:30', estimated_distance_km: 7.2, assigned_vehicle_reg: 'GJ-23-WS-07', route_corridor: 'University farms, quarters & Hadgood storage sumps' },
    ],
    evening_routes: [
      { id: 'r7-gt2', name: 'Hadgood Station Commercial Waste Lift', service_type: 'Garbage Truck', shift: 'evening', timing: '16:00 - 21:00', estimated_distance_km: 6.8, assigned_vehicle_reg: 'GJ-23-GT-07', route_corridor: 'Station market, dairy units & agro complexes' },
      { id: 'r7-ws2', name: 'Hadgood Outer Extension Water Tanker Run', service_type: 'Water Supply', shift: 'evening', timing: '15:00 - 19:30', estimated_distance_km: 5.5, assigned_vehicle_reg: 'GJ-23-WS-07', route_corridor: 'Peripheral farmer communities & livestock centers' },
    ],
  },
];

const STORAGE_KEY = 'nagarsanchalan_anand_city_3vehicles_v5';

export const getAnandCityWards = (): AnandWard[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    saveAnandCityWards(INITIAL_ANAND_CITY_WARDS);
    return INITIAL_ANAND_CITY_WARDS;
  }
  try {
    const parsed = JSON.parse(data);
    // Sanity check: must have 7 wards, each with exactly 3 vehicles
    if (Array.isArray(parsed) && parsed.length === 7 && parsed[0]?.allocated_vehicles?.length === 3) {
      return parsed;
    }
    saveAnandCityWards(INITIAL_ANAND_CITY_WARDS);
    return INITIAL_ANAND_CITY_WARDS;
  } catch {
    saveAnandCityWards(INITIAL_ANAND_CITY_WARDS);
    return INITIAL_ANAND_CITY_WARDS;
  }
};

export const saveAnandCityWards = (wards: AnandWard[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(wards));
};

// Option for Adding New Area in Ward
export const addAreaToWard = (
  wardId: number,
  newArea: Omit<WardArea, 'id'>
): AnandWard[] => {
  const wards = getAnandCityWards();
  const target = wards.find((w) => w.id === wardId);
  if (!target) return wards;

  const areaId = `a${wardId}-${Date.now()}`;
  target.areas.push({
    ...newArea,
    id: areaId,
  });

  saveAnandCityWards(wards);
  return wards;
};

// Option for Removing Area from Ward
export const removeAreaFromWard = (wardId: number, areaId: string): AnandWard[] => {
  const wards = getAnandCityWards();
  const target = wards.find((w) => w.id === wardId);
  if (!target) return wards;

  target.areas = target.areas.filter((a) => a.id !== areaId);
  saveAnandCityWards(wards);
  return wards;
};

// Option for Dividing Big Ward into 2
export const divideBigWardIntoTwo = (
  wardId: number,
  splitConfig: {
    wardAName: string;
    wardBName: string;
    wardACode: string;
    wardBCode: string;
    wardAColor: string;
    wardBColor: string;
    wardAAreaIds: string[];
    wardBAreaIds: string[];
  }
): AnandWard[] => {
  const wards = getAnandCityWards();
  const originalIndex = wards.findIndex((w) => w.id === wardId);
  if (originalIndex === -1) return wards;

  const original = wards[originalIndex];

  // Distribute areas
  const areasA = original.areas.filter((a) => splitConfig.wardAAreaIds.includes(a.id));
  const areasB = original.areas.filter((a) => splitConfig.wardBAreaIds.includes(a.id));

  // Polygon partition for Ward A and B
  const polyLen = original.boundary_polygon.length;
  const polyHalf = Math.ceil(polyLen / 2);
  const polyA = original.boundary_polygon.slice(0, polyHalf + 1);
  const polyB = original.boundary_polygon.slice(polyHalf - 1).concat([original.boundary_polygon[0]]);

  // Ward A retains 3 vehicles: Garbage Truck, Water Supply, Road Cleaning
  const vehiclesA = [`${splitConfig.wardACode}-GT`, `${splitConfig.wardACode}-WS`, `${splitConfig.wardACode}-RC`];
  const vehiclesB = [`${splitConfig.wardBCode}-GT`, `${splitConfig.wardBCode}-WS`, `${splitConfig.wardBCode}-RC`];

  const wardA: AnandWard = {
    id: original.id,
    ward_number: splitConfig.wardACode,
    ward_name: splitConfig.wardAName,
    size: 'medium',
    color: splitConfig.wardAColor,
    center: [original.center[0] - 0.003, original.center[1] - 0.003],
    boundary_polygon: polyA.length >= 3 ? polyA : original.boundary_polygon,
    vehicle_quota: 3,
    allocated_vehicles: vehiclesA,
    vehicle_details: [
      { registration_number: vehiclesA[0], type: 'Garbage Truck', model: 'Tata 1109 Garbage Truck', operating_window: '07:00 - 13:30', icon_label: 'Garbage Truck' },
      { registration_number: vehiclesA[1], type: 'Water Supply', model: 'Ashok Leyland 6000L Water Tanker', operating_window: '06:00 - 12:00', icon_label: 'Water Supply' },
      { registration_number: vehiclesA[2], type: 'Road Cleaning', model: 'Vacuum Sweeper Truck', operating_window: '04:00 - 07:00 (Pre-Dawn)', icon_label: 'Road Cleaning (Early Morning)' },
    ],
    areas: areasA.length ? areasA : original.areas.slice(0, Math.ceil(original.areas.length / 2)),
    road_corridors: original.road_corridors.slice(0, Math.ceil(original.road_corridors.length / 2)),
    shared_boundary_roads: original.shared_boundary_roads,
    morning_routes: [
      { id: `${splitConfig.wardACode}-rc`, name: `${splitConfig.wardAName} Pre-Dawn Road Cleaning`, service_type: 'Road Cleaning', shift: 'early_morning', timing: '04:00 - 07:00', estimated_distance_km: 7.5, assigned_vehicle_reg: vehiclesA[2], route_corridor: 'Main Avenue', traffic_note: 'Pre-traffic early morning sweep' },
      { id: `${splitConfig.wardACode}-gt`, name: `${splitConfig.wardAName} Garbage Collection`, service_type: 'Garbage Truck', shift: 'morning', timing: '07:00 - 13:30', estimated_distance_km: 6.0, assigned_vehicle_reg: vehiclesA[0], route_corridor: 'Residential Pols' },
      { id: `${splitConfig.wardACode}-ws`, name: `${splitConfig.wardAName} Water Supply`, service_type: 'Water Supply', shift: 'morning', timing: '06:00 - 11:30', estimated_distance_km: 5.0, assigned_vehicle_reg: vehiclesA[1], route_corridor: 'Community water points' },
    ],
    evening_routes: [
      { id: `${splitConfig.wardACode}-gt2`, name: `${splitConfig.wardAName} Evening Garbage Lift`, service_type: 'Garbage Truck', shift: 'evening', timing: '16:00 - 21:00', estimated_distance_km: 5.5, assigned_vehicle_reg: vehiclesA[0], route_corridor: 'Market clearance' },
    ],
  };

  const newWardId = Math.max(...wards.map((w) => w.id)) + 1;
  const wardB: AnandWard = {
    id: newWardId,
    ward_number: splitConfig.wardBCode,
    ward_name: splitConfig.wardBName,
    size: 'medium',
    color: splitConfig.wardBColor,
    center: [original.center[0] + 0.003, original.center[1] + 0.003],
    boundary_polygon: polyB.length >= 3 ? polyB : original.boundary_polygon,
    vehicle_quota: 3,
    allocated_vehicles: vehiclesB,
    vehicle_details: [
      { registration_number: vehiclesB[0], type: 'Garbage Truck', model: 'Tata 1109 Garbage Truck', operating_window: '07:00 - 13:30', icon_label: 'Garbage Truck' },
      { registration_number: vehiclesB[1], type: 'Water Supply', model: 'Ashok Leyland 6000L Water Tanker', operating_window: '06:00 - 12:00', icon_label: 'Water Supply' },
      { registration_number: vehiclesB[2], type: 'Road Cleaning', model: 'Vacuum Sweeper Truck', operating_window: '04:00 - 07:00 (Pre-Dawn)', icon_label: 'Road Cleaning (Early Morning)' },
    ],
    areas: areasB.length ? areasB : original.areas.slice(Math.ceil(original.areas.length / 2)),
    road_corridors: original.road_corridors.slice(Math.ceil(original.road_corridors.length / 2)),
    shared_boundary_roads: original.shared_boundary_roads,
    morning_routes: [
      { id: `${splitConfig.wardBCode}-rc`, name: `${splitConfig.wardBName} Pre-Dawn Road Cleaning`, service_type: 'Road Cleaning', shift: 'early_morning', timing: '04:00 - 07:00', estimated_distance_km: 7.5, assigned_vehicle_reg: vehiclesB[2], route_corridor: 'Main Avenue', traffic_note: 'Pre-traffic early morning sweep' },
      { id: `${splitConfig.wardBCode}-gt`, name: `${splitConfig.wardBName} Garbage Collection`, service_type: 'Garbage Truck', shift: 'morning', timing: '07:00 - 13:30', estimated_distance_km: 6.0, assigned_vehicle_reg: vehiclesB[0], route_corridor: 'Residential Pols' },
      { id: `${splitConfig.wardBCode}-ws`, name: `${splitConfig.wardBName} Water Supply`, service_type: 'Water Supply', shift: 'morning', timing: '06:00 - 11:30', estimated_distance_km: 5.0, assigned_vehicle_reg: vehiclesB[1], route_corridor: 'Community water points' },
    ],
    evening_routes: [
      { id: `${splitConfig.wardBCode}-gt2`, name: `${splitConfig.wardBName} Evening Garbage Lift`, service_type: 'Garbage Truck', shift: 'evening', timing: '16:00 - 21:00', estimated_distance_km: 5.5, assigned_vehicle_reg: vehiclesB[0], route_corridor: 'Market clearance' },
    ],
  };

  wards.splice(originalIndex, 1, wardA, wardB);
  saveAnandCityWards(wards);
  return wards;
};
