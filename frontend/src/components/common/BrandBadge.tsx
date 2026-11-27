import React from 'react';
import { Award } from 'lucide-react';

interface BrandBadgeProps {
  variant?: 'inline' | 'card' | 'pill';
  className?: string;
}

export const BrandBadge: React.FC<BrandBadgeProps> = ({ variant = 'inline', className = '' }) => {
  if (variant === 'pill') {
    return (
      <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-blue-800 text-xs font-semibold ${className}`}>
        <Award className="w-3.5 h-3.5 text-brand-600" />
        <span>SFIC Gujarat 2026 • PS000169 • Team ATMIYA</span>
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div className={`p-3.5 rounded-2xl bg-gradient-to-br from-slate-900 to-blue-950 text-white shadow-lg ${className}`}>
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-6 h-6 rounded flex items-center justify-center">
            <img src="/logo.png" alt="AMC" className="w-5 h-5 object-contain" />
          </div>
          <span className="text-xs font-bold tracking-wide uppercase text-blue-200">
            Anand Municipal Corporation
          </span>
        </div>
        <p className="text-xs text-slate-300 font-medium leading-relaxed">
          Smart Vehicle Fleet Management System
        </p>
        <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-blue-300/80">
          <span>Team: <strong className="text-white">ATMIYA</strong></span>
          <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px]">SFIC '26</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 text-xs text-slate-500 ${className}`}>
      <span className="font-semibold text-brand-700">Anand Municipal Corporation</span>
      <span className="text-slate-300">•</span>
      <span>PS000169</span>
      <span className="text-slate-300">•</span>
      <span className="font-medium text-slate-600">Team ATMIYA</span>
    </div>
  );
};

