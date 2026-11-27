import React from 'react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { VehicleActivity } from '../../types/dashboard';
import { Truck, Gauge } from 'lucide-react';
import { formatTimeAgo } from '../../utils/formatters';

interface RecentVehicleActivityProps {
  activities: VehicleActivity[];
}

export const RecentVehicleActivity: React.FC<RecentVehicleActivityProps> = ({ activities }) => {
  const getStatusBadge = (status: VehicleActivity['status']) => {
    switch (status) {
      case 'on_route':
        return <Badge variant="success" dot size="sm">On Route</Badge>;
      case 'idle':
        return <Badge variant="warning" dot size="sm">Idle / Standby</Badge>;
      case 'stopped':
        return <Badge variant="danger" dot size="sm">Stopped</Badge>;
      case 'refueling':
        return <Badge variant="info" dot size="sm">Refueling</Badge>;
      default:
        return <Badge variant="neutral" size="sm">{status}</Badge>;
    }
  };

  return (
    <Card
      title="Recent Municipal Vehicle Activity"
      subtitle="Live GPS telemetry feed from Anand Municipal Corporation fleet"
      action={
        <span className="text-xs font-bold text-brand-600 hover:underline cursor-pointer">
          View All Vehicles →
        </span>
      }
    >
      <div className="overflow-x-auto -mx-5 px-5">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <th className="pb-3 font-semibold">Vehicle</th>
              <th className="pb-3 font-semibold">Type</th>
              <th className="pb-3 font-semibold">Driver</th>
              <th className="pb-3 font-semibold">Ward & Route</th>
              <th className="pb-3 font-semibold">Speed</th>
              <th className="pb-3 font-semibold">Status</th>
              <th className="pb-3 font-semibold text-right">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100/80">
            {activities.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                {/* Vehicle Reg No */}
                <td className="py-3.5 font-extrabold text-slate-800 flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-50 text-brand-600 flex items-center justify-center flex-shrink-0">
                    <Truck className="w-3.5 h-3.5" />
                  </div>
                  <span>{item.vehicle_no}</span>
                </td>

                {/* Type */}
                <td className="py-3.5 text-slate-600 font-medium">
                  {item.type}
                </td>

                {/* Driver */}
                <td className="py-3.5 font-semibold text-slate-700">
                  {item.driver_name}
                </td>

                {/* Ward & Route */}
                <td className="py-3.5">
                  <div className="font-semibold text-slate-800 leading-tight">{item.ward}</div>
                  <div className="text-[11px] text-slate-400 truncate max-w-[180px]">{item.route_name}</div>
                </td>

                {/* Speed */}
                <td className="py-3.5">
                  <span className="inline-flex items-center gap-1 font-bold text-slate-700">
                    <Gauge className="w-3.5 h-3.5 text-slate-400" />
                    {item.speed_kmh} km/h
                  </span>
                </td>

                {/* Status */}
                <td className="py-3.5">
                  {getStatusBadge(item.status)}
                </td>

                {/* Updated */}
                <td className="py-3.5 text-right text-slate-400 font-medium whitespace-nowrap">
                  {formatTimeAgo(item.last_updated)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
