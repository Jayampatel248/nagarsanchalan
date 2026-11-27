import { request } from './api';
import { DashboardData, FilterPeriod } from '../types/dashboard';

export const dashboardService = {
  /**
   * Fetch dashboard statistics from FastAPI backend:
   * GET /api/v1/dashboard/stats?period={today|week|month}
   */
  async getDashboardData(period: FilterPeriod = 'today'): Promise<DashboardData> {
    try {
      const data = await request<DashboardData>(`/api/v1/dashboard/stats?period=${period}`);
      return {
        ...data,
        is_demo_fallback: false,
      };
    } catch {
      // Return structured demo data clearly labeled for development inspection
      return this.getDemoDashboardData(period);
    }
  },

  /**
   * Demo dataset for Anand Municipal Corporation (SFIC Gujarat 2026)
   * Explicitly labeled as demo fallback.
   */
  getDemoDashboardData(period: FilterPeriod): DashboardData {
    // Multipliers based on selected time filter
    const multiplier = period === 'month' ? 3.8 : period === 'week' ? 1.6 : 1.0;

    return {
      period,
      is_demo_fallback: true,
      stats: {
        total_vehicles: 48,
        active_vehicles: Math.round(36 * (period === 'today' ? 1 : 0.95)),
        available_vehicles: 8,
        maintenance_vehicles: 4,
        active_trips: Math.round(28 * multiplier),
        pending_alerts: period === 'today' ? 3 : period === 'week' ? 9 : 14,
        fleet_utilization_percent: 86,
      },
      activities: [
        {
          id: 'ACT-101',
          vehicle_no: 'GJ-23-GA-1044',
          type: 'Waste Tipper',
          driver_name: 'Mahesh V. Parmar',
          ward: 'Ward 1 – Station Area',
          route_name: 'Morning Collection Route A-3',
          speed_kmh: 24,
          status: 'on_route',
          last_updated: new Date(Date.now() - 3 * 60000).toISOString(),
        },
        {
          id: 'ACT-102',
          vehicle_no: 'GJ-23-GB-2089',
          type: 'Sweeper Machine',
          driver_name: 'Dinesh K. Solanki',
          ward: 'Ward 2 – Gamdi Road',
          route_name: 'Commercial Sweeping Corridor',
          speed_kmh: 12,
          status: 'on_route',
          last_updated: new Date(Date.now() - 7 * 60000).toISOString(),
        },
        {
          id: 'ACT-103',
          vehicle_no: 'GJ-23-GA-3112',
          type: 'Water Tanker',
          driver_name: 'Ketan R. Vaghela',
          ward: 'Ward 4 – Anand Town Hall',
          route_name: 'Depot Standby / Refilling',
          speed_kmh: 0,
          status: 'idle',
          last_updated: new Date(Date.now() - 15 * 60000).toISOString(),
        },
        {
          id: 'ACT-104',
          vehicle_no: 'GJ-23-GC-4190',
          type: 'Dumper',
          driver_name: 'Ramesh B. Rathod',
          ward: 'Ward 3 – Vidyanagar Link',
          route_name: 'Solid Waste Transfer to Trenching Ground',
          speed_kmh: 38,
          status: 'on_route',
          last_updated: new Date(Date.now() - 1 * 60000).toISOString(),
        },
        {
          id: 'ACT-105',
          vehicle_no: 'GJ-23-GA-0855',
          type: 'Inspection Van',
          driver_name: 'Sunil J. Pandya',
          ward: 'Ward 5 – GIDC Industrial Area',
          route_name: 'Scheduled Maintenance Bay 2',
          speed_kmh: 0,
          status: 'stopped',
          last_updated: new Date(Date.now() - 45 * 60000).toISOString(),
        },
      ],
      alerts: [
        {
          id: 'ALT-401',
          severity: 'critical',
          vehicle_no: 'GJ-23-GB-2089',
          alert_type: 'Route Deviation',
          description: 'Vehicle diverted 850m off designated Gamdi Road corridor into unapproved sector.',
          timestamp: new Date(Date.now() - 12 * 60000).toISOString(),
          ward: 'Ward 2',
          resolved: false,
        },
        {
          id: 'ALT-402',
          severity: 'warning',
          vehicle_no: 'GJ-23-GC-4190',
          alert_type: 'Overspeeding',
          description: 'Vehicle registered 52 km/h inside 30 km/h municipal residential zone.',
          timestamp: new Date(Date.now() - 25 * 60000).toISOString(),
          ward: 'Ward 3',
          resolved: false,
        },
        {
          id: 'ALT-403',
          severity: 'info',
          vehicle_no: 'GJ-23-GA-0855',
          alert_type: 'Maintenance Due',
          description: 'Hydraulic lift routine service is due in 120 operating kilometers.',
          timestamp: new Date(Date.now() - 90 * 60000).toISOString(),
          ward: 'Ward 5',
          resolved: false,
        },
      ],
      ward_progress: [
        { ward_name: 'Ward 1 (Station & Market)', completed_percent: 78, total_checkpoints: 64, completed_checkpoints: 50 },
        { ward_name: 'Ward 2 (Gamdi & Old City)', completed_percent: 62, total_checkpoints: 48, completed_checkpoints: 30 },
        { ward_name: 'Ward 3 (Vidyanagar Road)', completed_percent: 91, total_checkpoints: 55, completed_checkpoints: 50 },
        { ward_name: 'Ward 4 (Town Hall & Civil)', completed_percent: 84, total_checkpoints: 44, completed_checkpoints: 37 },
      ],
    };
  },
};

