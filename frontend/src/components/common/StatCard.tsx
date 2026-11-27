import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: number | string;
  sublabel?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive?: boolean;
    isNeutral?: boolean;
  };
  accentColor?: 'blue' | 'emerald' | 'amber' | 'rose' | 'sky' | 'indigo';
  sparkline?: 'up' | 'down' | 'steady';
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  sublabel,
  icon: Icon,
  trend,
  accentColor = 'blue',
  sparkline = 'steady',
  className = '',
}) => {
  const accentStyles = {
    blue: {
      bg: 'bg-blue-50 text-brand-600',
      badge: 'bg-blue-50 text-blue-700',
      stroke: '#3862F8',
    },
    emerald: {
      bg: 'bg-emerald-50 text-emerald-600',
      badge: 'bg-emerald-50 text-emerald-700',
      stroke: '#10B981',
    },
    amber: {
      bg: 'bg-amber-50 text-amber-600',
      badge: 'bg-amber-50 text-amber-700',
      stroke: '#F59E0B',
    },
    rose: {
      bg: 'bg-rose-50 text-rose-600',
      badge: 'bg-rose-50 text-rose-700',
      stroke: '#EF4444',
    },
    sky: {
      bg: 'bg-sky-50 text-sky-600',
      badge: 'bg-sky-50 text-sky-700',
      stroke: '#0EA5E9',
    },
    indigo: {
      bg: 'bg-indigo-50 text-indigo-600',
      badge: 'bg-indigo-50 text-indigo-700',
      stroke: '#6366F1',
    },
  };

  const style = accentStyles[accentColor];

  return (
    <div className={`bg-white rounded-2xl border border-slate-100 shadow-card p-5 hover:shadow-soft transition-all duration-200 ${className}`}>
      {/* Top Header */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {label}
        </span>
        <div className={`w-9 h-9 rounded-xl ${style.bg} flex items-center justify-center`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {/* Main Metric Value & Sparkline */}
      <div className="flex items-end justify-between">
        <div>
          <div className="text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight leading-none">
            {value}
          </div>
          {sublabel && (
            <p className="text-xs text-slate-500 mt-1 font-medium">{sublabel}</p>
          )}
        </div>

        {/* Subtle decorative sparkline SVG */}
        <div className="w-16 h-8 flex items-center justify-end">
          <svg className="w-full h-full" viewBox="0 0 60 25" fill="none">
            {sparkline === 'up' && (
              <path
                d="M2 20 C 15 18, 25 22, 35 10 C 45 4, 52 8, 58 2"
                stroke={style.stroke}
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />
            )}
            {sparkline === 'down' && (
              <path
                d="M2 4 C 15 6, 25 3, 35 15 C 45 22, 52 18, 58 23"
                stroke={style.stroke}
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />
            )}
            {sparkline === 'steady' && (
              <path
                d="M2 13 C 15 10, 25 15, 35 12 C 45 13, 52 11, 58 12"
                stroke={style.stroke}
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />
            )}
          </svg>
        </div>
      </div>

      {/* Trend Pill */}
      {trend && (
        <div className="mt-3.5 pt-2.5 border-t border-slate-50 flex items-center gap-1.5">
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              trend.isPositive
                ? 'bg-emerald-50 text-emerald-700'
                : trend.isNeutral
                ? 'bg-slate-100 text-slate-700'
                : 'bg-rose-50 text-rose-700'
            }`}
          >
            {trend.value}
          </span>
          <span className="text-[11px] text-slate-400">vs target shift</span>
        </div>
      )}
    </div>
  );
};

