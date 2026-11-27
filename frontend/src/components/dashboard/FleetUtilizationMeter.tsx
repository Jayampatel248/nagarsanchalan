import React from 'react';
import { Card } from '../common/Card';
import { WardProgress } from '../../types/dashboard';

interface FleetUtilizationMeterProps {
  wardProgress: WardProgress[];
}

export const FleetUtilizationMeter: React.FC<FleetUtilizationMeterProps> = ({ wardProgress }) => {
  const barColors = [
    'from-blue-600 to-indigo-500',
    'from-emerald-500 to-teal-400',
    'from-sky-500 to-blue-400',
    'from-indigo-500 to-purple-500',
  ];

  return (
    <Card
      title="Ward Collection & Route Completion"
      subtitle="Today's scheduled service point completion across Anand"
    >
      <div className="space-y-4 pt-1">
        {wardProgress.map((item, idx) => {
          const colorClass = barColors[idx % barColors.length];
          return (
            <div key={item.ward_name} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800">{item.ward_name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400">
                    {item.completed_checkpoints}/{item.total_checkpoints} points
                  </span>
                  <span className="font-extrabold text-brand-600">{item.completed_percent}%</span>
                </div>
              </div>

              {/* Progress Bar Container */}
              <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${colorClass} transition-all duration-700 ease-out`}
                  style={{ width: `${item.completed_percent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

