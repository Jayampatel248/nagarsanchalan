import { request } from './api';

export interface Vehicle {
  id: number;
  registration_number: string;
  vehicle_type: string;
  make_model: string;
  fuel_type: string;
  capacity?: string;
  assigned_ward_id?: number;
  status: 'available' | 'on_duty' | 'maintenance' | 'inactive';
  active_driver_id?: number;
  active_driver_name?: string;
  ward_name?: string;
  total_km_moved?: number;
  created_at: string;
  updated_at: string;
}

export interface DriverProfile {
  id: number;
  user_id: number;
  full_name: string;
  email?: string;
  phone?: string;
  license_number: string;
  license_type: string;
  license_expiry: string;
  availability_status: 'available' | 'on_duty' | 'off_duty';
  assigned_vehicle_id?: number;
  assigned_vehicle_reg?: string;
  created_at: string;
}

export interface Ward {
  id: number;
  ward_number: string;
  ward_name: string;
  zone?: string;
  description?: string;
  status: string;
  created_at: string;
}

export interface ServicePoint {
  id: number;
  name: string;
  ward_id: number;
  address?: string;
  point_type: string;
  latitude: number;
  longitude: number;
  geofence_radius: number;
  status: string;
  created_at: string;
}

export interface Route {
  id: number;
  route_name: string;
  route_code: string;
  ward_id: number;
  ward_name?: string;
  description?: string;
  estimated_distance_km: number;
  estimated_duration_min: number;
  corridor_buffer_meters: number;
  status: string;
  checkpoints_count: number;
  created_at: string;
}

export interface DutyAssignment {
  id: number;
  route_id: number;
  vehicle_id: number;
  driver_id: number;
  duty_date: string;
  shift_name: string;
  planned_start_time: string;
  planned_end_time: string;
  status: 'scheduled' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';
  notes?: string;
  route_name?: string;
  vehicle_reg?: string;
  driver_name?: string;
  created_at: string;
}

export interface Trip {
  id: number;
  assignment_id: number;
  vehicle_id: number;
  vehicle_reg?: string;
  driver_id: number;
  driver_name?: string;
  route_name?: string;
  start_time?: string;
  end_time?: string;
  start_lat?: number;
  start_lng?: number;
  end_lat?: number;
  end_lng?: number;
  distance_km: number;
  status: 'not_started' | 'in_progress' | 'completed' | 'cancelled';
  tracking_status: 'active' | 'paused' | 'completed';
  is_simulated: boolean;
  created_at: string;
}

export interface GPSPoint {
  id: number;
  trip_id: number;
  vehicle_id: number;
  vehicle_reg?: string;
  vehicle_type?: string;
  driver_id?: number;
  driver_name?: string;
  route_name?: string;
  latitude: number;
  longitude: number;
  speed_kmh: number;
  heading_deg: number;
  accuracy_m: number;
  timestamp: string;
  is_simulated: boolean;
}

export interface CheckpointVisit {
  id: number;
  trip_id: number;
  service_point_id: number;
  service_point_name?: string;
  arrival_time?: string;
  latitude?: number;
  longitude?: number;
  status: 'pending' | 'reached' | 'missed';
}

export interface RouteDeviationAlert {
  id: number;
  trip_id: number;
  vehicle_id: number;
  vehicle_reg?: string;
  driver_id: number;
  driver_name?: string;
  latitude: number;
  longitude: number;
  deviation_distance_meters: number;
  timestamp: string;
  status: 'unacknowledged' | 'acknowledged' | 'resolved';
  notes?: string;
}

export const fleetService = {
  // Vehicles
  getVehicles: async (status?: string, wardId?: number, search?: string) => {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (wardId) params.append('ward_id', String(wardId));
    if (search) params.append('search', search);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return request<Vehicle[]>(`/api/v1/vehicles/${qs}`);
  },
  createVehicle: async (payload: Partial<Vehicle>) => {
    return request<Vehicle>('/api/v1/vehicles/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateVehicle: async (id: number, payload: Partial<Vehicle>) => {
    return request<Vehicle>(`/api/v1/vehicles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  deleteVehicle: async (id: number) => {
    return request<void>(`/api/v1/vehicles/${id}`, { method: 'DELETE' });
  },

  // Drivers
  getDriverCandidates: async () => {
    return request<{ id: number; full_name: string; email: string; phone?: string }[]>('/api/v1/drivers/candidates');
  },
  getDrivers: async (status?: string) => {
    const qs = status ? `?status=${status}` : '';
    return request<DriverProfile[]>(`/api/v1/drivers/${qs}`);
  },
  createDriver: async (payload: any) => {
    return request<DriverProfile>('/api/v1/drivers/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateDriver: async (id: number, payload: any) => {
    return request<DriverProfile>(`/api/v1/drivers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  deleteDriver: async (id: number) => {
    return request<void>(`/api/v1/drivers/${id}`, { method: 'DELETE' });
  },

  // Wards & Service Points
  getWards: async () => {
    return request<Ward[]>('/api/v1/wards/');
  },
  createWard: async (payload: Partial<Ward>) => {
    return request<Ward>('/api/v1/wards/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  getServicePoints: async (wardId?: number, pointType?: string) => {
    const params = new URLSearchParams();
    if (wardId) params.append('ward_id', String(wardId));
    if (pointType) params.append('point_type', pointType);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return request<ServicePoint[]>(`/api/v1/wards/service-points${qs}`);
  },
  createServicePoint: async (payload: Partial<ServicePoint>) => {
    return request<ServicePoint>('/api/v1/wards/service-points', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  deleteServicePoint: async (id: number) => {
    return request<void>(`/api/v1/wards/service-points/${id}`, { method: 'DELETE' });
  },

  // Routes & Duty Assignments
  getRoutes: async (wardId?: number) => {
    const qs = wardId ? `?ward_id=${wardId}` : '';
    return request<Route[]>(`/api/v1/routes/${qs}`);
  },
  createRoute: async (payload: any) => {
    return request<Route>('/api/v1/routes/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  getAssignments: async (status?: string, date?: string) => {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (date) params.append('duty_date', date);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return request<DutyAssignment[]>(`/api/v1/routes/assignments${qs}`);
  },
  createAssignment: async (payload: any) => {
    return request<DutyAssignment>('/api/v1/routes/assignments', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateAssignment: async (id: number, payload: any) => {
    return request<DutyAssignment>(`/api/v1/routes/assignments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  // Trips & Execution
  getTrips: async (status?: string) => {
    const qs = status ? `?status=${status}` : '';
    return request<Trip[]>(`/api/v1/trips/${qs}`);
  },
  startTrip: async (payload: { assignment_id: number; start_lat: number; start_lng: number; is_simulated?: boolean }) => {
    return request<Trip>('/api/v1/trips/start', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  endTrip: async (tripId: number, payload: { end_lat: number; end_lng: number; distance_km?: number }) => {
    return request<Trip>(`/api/v1/trips/${tripId}/end`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  getTripCheckpoints: async (tripId: number) => {
    return request<CheckpointVisit[]>(`/api/v1/trips/${tripId}/checkpoints`);
  },

  // GPS & Live Map
  getLatestGPSPositions: async () => {
    return request<GPSPoint[]>('/api/v1/gps/latest');
  },
  getTripTrail: async (tripId: number) => {
    return request<GPSPoint[]>(`/api/v1/gps/trail/${tripId}`);
  },
  sendGPSPing: async (payload: {
    trip_id: number;
    vehicle_id: number;
    latitude: number;
    longitude: number;
    speed_kmh?: number;
    heading_deg?: number;
    accuracy_m?: number;
    is_simulated?: boolean;
  }) => {
    return request<GPSPoint>('/api/v1/gps/ping', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Alerts
  getAlerts: async (status?: string) => {
    const qs = status ? `?status=${status}` : '';
    return request<RouteDeviationAlert[]>(`/api/v1/alerts/${qs}`);
  },
  acknowledgeAlert: async (id: number) => {
    return request<RouteDeviationAlert>(`/api/v1/alerts/${id}/acknowledge`, {
      method: 'POST',
    });
  },
  resolveAlert: async (id: number) => {
    return request<RouteDeviationAlert>(`/api/v1/alerts/${id}/resolve`, {
      method: 'POST',
    });
  },
};
