import React from 'react';
import { FilterPeriod } from '../../types/dashboard';
import { Calendar, RefreshCw } from 'lucide-react';

interface DateFilterBarProps {
  currentPeriod: FilterPeriod;
  onPeriodChange: (period: FilterPeriod) => void;
  onRefresh: () => void;
  isLoading?: boolean;
}

export const DateFilterBar: React.FC<DateFilterBarProps> = ({
  currentPeriod,
  onPeriodChange,
  onRefresh,
  isLoading = false,
}) => {
  const options: { id: FilterPeriod; label: string }[] = [
    { id: 'today', label: 'Today' },
    { id: 'week', label: 'This Week' },
    { id: 'month', label: 'This Month' },
  ];

  return (
    <div className="flex items-center justify-between flex-wrap gap-3 py-1">
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-brand-600" />
          Filter Period:
        </span>
        <div className="inline-flex p-1 bg-white border border-slate-200/80 rounded-xl shadow-sm">
          {options.map((opt) => (
            <button
              key={opt.id}
              onClick={() => onPeriodChange(opt.id)}
              className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all duration-200 ${
                currentPeriod === opt.id
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-white border border-slate-200/80 text-slate-700 hover:bg-slate-50 shadow-sm transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-brand-600' : 'text-slate-500'}`} />
          <span>Refresh Fleet Data</span>
        </button>
      </div>
    </div>
  );
};

