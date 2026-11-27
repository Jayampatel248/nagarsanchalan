import React from 'react';
import { Card } from '../common/Card';
import { SummaryStats } from '../../types/dashboard';

interface StatusDistributionChartProps {
  stats: SummaryStats;
}

export const StatusDistributionChart: React.FC<StatusDistributionChartProps> = ({ stats }) => {
  const total = stats.total_vehicles || 1;
  const activePercent = Math.round((stats.active_vehicles / total) * 100);
  const availablePercent = Math.round((stats.available_vehicles / total) * 100);
  const maintenancePercent = 100 - activePercent - availablePercent;

  // SVG circular stroke calculation
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const activeDash = (activePercent / 100) * circumference;
  const availableDash = (availablePercent / 100) * circumference;
  const maintenanceDash = (maintenancePercent / 100) * circumference;

  return (
    <Card
      title="Fleet Status Distribution"
      subtitle="Real-time operational readiness across AMC wards"
    >
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-2">
        {/* Circular Donut Gauge (Directly adapted from Reference 2 "95% BUSYNESS") */}
        <div className="relative w-40 h-40 flex items-center justify-center flex-shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            {/* Background Circle */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              className="stroke-slate-100"
              strokeWidth="9"
              fill="none"
            />
            {/* Active (Royal Blue / Emerald gradient) */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke="#3862F8"
              strokeWidth="9"
              strokeDasharray={`${activeDash} ${circumference}`}
              strokeLinecap="round"
              fill="none"
              className="transition-all duration-1000 ease-out"
            />
            {/* Available (Sky blue) */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke="#38BDF8"
              strokeWidth="9"
              strokeDasharray={`${availableDash} ${circumference}`}
              strokeDashoffset={-activeDash}
              strokeLinecap="round"
              fill="none"
              className="transition-all duration-1000 ease-out"
            />
            {/* Maintenance (Amber) */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke="#F59E0B"
              strokeWidth="9"
              strokeDasharray={`${maintenanceDash} ${circumference}`}
              strokeDashoffset={-(activeDash + availableDash)}
              strokeLinecap="round"
              fill="none"
              className="transition-all duration-1000 ease-out"
            />
          </svg>

          {/* Center Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-extrabold text-slate-900 tracking-tight leading-none">
              {stats.fleet_utilization_percent}%
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
              Utilization
            </span>
          </div>
        </div>

        {/* Legend Breakdown */}
        <div className="flex-1 w-full space-y-3">
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-blue-50/50 border border-blue-100">
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-[#3862F8]" />
              <span className="text-xs font-bold text-slate-700">Active On Route</span>
            </div>
            <div className="text-right">
              <span className="text-xs font-extrabold text-slate-900">{stats.active_vehicles}</span>
              <span className="text-[10px] text-slate-400 ml-1.5">({activePercent}%)</span>
            </div>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-xl bg-sky-50/50 border border-sky-100">
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-[#38BDF8]" />
              <span className="text-xs font-bold text-slate-700">Available / Depot</span>
            </div>
            <div className="text-right">
              <span className="text-xs font-extrabold text-slate-900">{stats.available_vehicles}</span>
              <span className="text-[10px] text-slate-400 ml-1.5">({availablePercent}%)</span>
            </div>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-xl bg-amber-50/50 border border-amber-100">
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-[#F59E0B]" />
              <span className="text-xs font-bold text-slate-700">In Maintenance</span>
            </div>
            <div className="text-right">
              <span className="text-xs font-extrabold text-slate-900">{stats.maintenance_vehicles}</span>
              <span className="text-[10px] text-slate-400 ml-1.5">({maintenancePercent}%)</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

