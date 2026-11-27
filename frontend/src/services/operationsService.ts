import { request } from './api';

export interface FuelRecord {
  id: number;
  vehicle_id: number;
  vehicle_reg?: string;
  driver_id?: number;
  driver_name?: string;
  fuel_date: string;
  fuel_type: string;
  liters_or_kg: number;
  cost_inr: number;
  cost_per_unit: number;
  total_km_moved?: number;
  odometer_km?: number;
  receipt_number?: string;
  petrol_pump_name?: string;
  notes?: string;
  is_anomaly: boolean;
  anomaly_reason?: string;
  is_demo: boolean;
  created_at: string;
}

export interface MaintenanceRecord {
  id: number;
  vehicle_id: number;
  vehicle_reg?: string;
  service_type: string;
  service_date: string;
  odometer_km?: number;
  cost_inr: number;
  service_center: string;
  next_service_date?: string;
  next_service_odometer?: number;
  status: 'completed' | 'scheduled' | 'in_progress';
  notes?: string;
  is_demo: boolean;
  created_at: string;
}

export interface BreakdownRecord {
  id: number;
  vehicle_id: number;
  vehicle_reg?: string;
  driver_id: number;
  driver_name?: string;
  breakdown_location: string;
  breakdown_type: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  latitude?: number;
  longitude?: number;
  reported_at: string;
  status: 'reported' | 'assigned_mechanic' | 'under_repair' | 'resolved';
  replacement_vehicle_id?: number;
  replacement_vehicle_reg?: string;
  resolved_at?: string;
  resolution_notes?: string;
  is_demo: boolean;
}

export interface FleetReportSummary {
  total_vehicles: number;
  active_vehicles: number;
  available_vehicles: number;
  maintenance_vehicles: number;
  total_drivers: number;
  active_drivers: number;
  trips_completed: number;
  trips_in_progress: number;
  total_distance_km: number;
  total_fuel_liters: number;
  total_fuel_expenditure_inr: number;
  total_maintenance_expenditure_inr: number;
  total_alerts_count: number;
  unresolved_alerts_count: number;
  fleet_utilization_percent: number;
}

export const operationsService = {
  // Fuel
  getFuelRecords: async (vehicleId?: number, anomaliesOnly?: boolean) => {
    const params = new URLSearchParams();
    if (vehicleId) params.append('vehicle_id', String(vehicleId));
    if (anomaliesOnly) params.append('anomalies_only', 'true');
    const qs = params.toString() ? `?${params.toString()}` : '';
    return request<FuelRecord[]>(`/api/v1/operations/fuel${qs}`);
  },
  createFuelRecord: async (payload: Partial<FuelRecord>) => {
    return request<FuelRecord>('/api/v1/operations/fuel', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Maintenance
  getMaintenanceRecords: async (vehicleId?: number) => {
    const qs = vehicleId ? `?vehicle_id=${vehicleId}` : '';
    return request<MaintenanceRecord[]>(`/api/v1/operations/maintenance${qs}`);
  },
  createMaintenanceRecord: async (payload: Partial<MaintenanceRecord>) => {
    return request<MaintenanceRecord>('/api/v1/operations/maintenance', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateMaintenanceRecord: async (id: number, payload: Partial<MaintenanceRecord>) => {
    return request<MaintenanceRecord>(`/api/v1/operations/maintenance/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  // Breakdowns
  getBreakdowns: async (status?: string) => {
    const qs = status ? `?status=${status}` : '';
    return request<BreakdownRecord[]>(`/api/v1/operations/breakdowns${qs}`);
  },
  reportBreakdown: async (payload: Partial<BreakdownRecord>) => {
    return request<BreakdownRecord>('/api/v1/operations/breakdowns', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  resolveBreakdown: async (id: number, payload: { resolution_notes: string; replacement_vehicle_id?: number }) => {
    return request<BreakdownRecord>(`/api/v1/operations/breakdowns/${id}/resolve`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Reports
  getSummaryReport: async () => {
    return request<FleetReportSummary>('/api/v1/operations/reports/summary');
  },
};

