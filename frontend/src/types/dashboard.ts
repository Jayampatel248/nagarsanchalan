export type FilterPeriod = 'today' | 'week' | 'month';

export interface SummaryStats {
  total_vehicles: number;
  active_vehicles: number;
  available_vehicles: number;
  maintenance_vehicles: number;
  active_trips: number;
  pending_alerts: number;
  fleet_utilization_percent: number;
}

export interface VehicleActivity {
  id: string;
  vehicle_no: string;
  type: 'Waste Tipper' | 'Sweeper Machine' | 'Water Tanker' | 'Dumper' | 'Inspection Van';
  driver_name: string;
  ward: string;
  route_name: string;
  speed_kmh: number;
  status: 'on_route' | 'idle' | 'stopped' | 'refueling';
  last_updated: string;
}

export interface MunicipalAlert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  vehicle_no: string;
  alert_type: 'Route Deviation' | 'Overspeeding' | 'Maintenance Due' | 'Geofence Breach' | 'SOS / Breakdown';
  description: string;
  timestamp: string;
  ward: string;
  resolved: boolean;
}

export interface WardProgress {
  ward_name: string;
  completed_percent: number;
  total_checkpoints: number;
  completed_checkpoints: number;
}

export interface DashboardData {
  stats: SummaryStats;
  activities: VehicleActivity[];
  alerts: MunicipalAlert[];
  ward_progress: WardProgress[];
  period: FilterPeriod;
  is_demo_fallback?: boolean;
}

