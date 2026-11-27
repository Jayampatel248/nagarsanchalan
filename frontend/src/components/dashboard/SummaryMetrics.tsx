import React from 'react';
import { Truck, CheckCircle2, Clock, Wrench, Navigation, AlertTriangle } from 'lucide-react';
import { StatCard } from '../common/StatCard';
import { SummaryStats } from '../../types/dashboard';

interface SummaryMetricsProps {
  stats: SummaryStats;
}

export const SummaryMetrics: React.FC<SummaryMetricsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5 sm:gap-4">
      {/* 1. Total Vehicles */}
      <StatCard
        label="Total Vehicles"
        value={stats.total_vehicles}
        sublabel="AMC Fleet Fleet Size"
        icon={Truck}
        accentColor="blue"
        sparkline="steady"
        trend={{ value: '100%', isPositive: true }}
      />

      {/* 2. Active Vehicles */}
      <StatCard
        label="Active on Route"
        value={stats.active_vehicles}
        sublabel="Live on GPS Track"
        icon={CheckCircle2}
        accentColor="emerald"
        sparkline="up"
        trend={{ value: '+12%', isPositive: true }}
      />

      {/* 3. Available Vehicles */}
      <StatCard
        label="Available / Idle"
        value={stats.available_vehicles}
        sublabel="In Depot Standby"
        icon={Clock}
        accentColor="sky"
        sparkline="steady"
        trend={{ value: 'Standby', isNeutral: true }}
      />

      {/* 4. Vehicles under Maintenance */}
      <StatCard
        label="In Maintenance"
        value={stats.maintenance_vehicles}
        sublabel="Depot Workshop Bay"
        icon={Wrench}
        accentColor="amber"
        sparkline="down"
        trend={{ value: '-2 units', isPositive: true }}
      />

      {/* 5. Active Trips */}
      <StatCard
        label="Active Trips"
        value={stats.active_trips}
        sublabel="Assigned Duties"
        icon={Navigation}
        accentColor="indigo"
        sparkline="up"
        trend={{ value: '+8%', isPositive: true }}
      />

      {/* 6. Pending Alerts */}
      <StatCard
        label="Pending Alerts"
        value={stats.pending_alerts}
        sublabel="Needs Attention"
        icon={AlertTriangle}
        accentColor="rose"
        sparkline="down"
        trend={{ value: stats.pending_alerts > 0 ? 'Urgent' : 'Clear', isPositive: stats.pending_alerts === 0 }}
      />
    </div>
  );
};

