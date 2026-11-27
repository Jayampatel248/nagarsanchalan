import React from 'react';
import { Calendar, Truck, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const WelcomeBanner: React.FC = () => {
  const { user } = useAuth();
  const todayStr = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#3862F8] via-[#2F54DE] to-[#1E3A8A] text-white p-6 sm:p-7 shadow-lg shadow-brand-500/15">
      {/* Decorative Background Contour Lines */}
      <div className="absolute inset-0 pointer-events-none opacity-15">
        <svg className="w-full h-full" viewBox="0 0 800 200" fill="none" preserveAspectRatio="none">
          <path d="M0 120 C 150 180, 350 40, 500 120 C 650 200, 750 60, 800 100" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M0 60 C 200 120, 400 20, 600 90 C 700 130, 750 40, 800 70" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>
      </div>

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          {/* Date Badge (Matching Reference 2 pill) */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-blue-100 text-xs font-semibold mb-3">
            <Calendar className="w-3.5 h-3.5" />
            <span>{todayStr}</span>
          </div>

          <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
            Good Day, {user?.full_name?.split(' ')[0] || 'Fleet Officer'}!
          </h2>
          <p className="text-xs sm:text-sm text-blue-100 font-medium mt-1 max-w-xl leading-relaxed">
            Anand Municipal Corporation operational fleet is running smoothly. 36 vehicles deployed across Wards 1 to 5.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Sanitation Routes On Track</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 text-blue-100 text-xs font-semibold">
              <Truck className="w-3.5 h-3.5 text-blue-300" />
              <span>48 Total Fleet Units</span>
            </div>
          </div>
        </div>

        {/* Right side: Illustration graphic */}
        <div className="hidden md:flex items-center justify-center flex-shrink-0">
          <div className="relative w-36 h-28 flex items-center justify-center">
            {/* Soft Radial Glow */}
            <div className="absolute w-28 h-28 rounded-full bg-blue-400/20 blur-xl" />
            <svg viewBox="0 0 160 120" fill="none" className="w-full h-full relative z-10">
              {/* Municipal Cityscape Silhouette */}
              <rect x="20" y="45" width="25" height="55" rx="3" fill="#60A5FA" fillOpacity="0.4" />
              <rect x="50" y="30" width="30" height="70" rx="3" fill="#93C5FD" fillOpacity="0.3" />
              <rect x="85" y="50" width="22" height="50" rx="3" fill="#60A5FA" fillOpacity="0.4" />
              <rect x="112" y="38" width="28" height="62" rx="3" fill="#93C5FD" fillOpacity="0.25" />

              {/* Road line */}
              <line x1="10" y1="100" x2="150" y2="100" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
              <line x1="30" y1="100" x2="50" y2="100" stroke="#10B981" strokeWidth="3" strokeLinecap="round" />
              <line x1="80" y1="100" x2="100" y2="100" stroke="#10B981" strokeWidth="3" strokeLinecap="round" />

              {/* Municipal Truck SVG Shape */}
              <g transform="translate(42, 60)">
                <rect x="0" y="10" width="46" height="22" rx="4" fill="#FFFFFF" />
                <rect x="44" y="15" width="16" height="17" rx="3" fill="#10B981" />
                <rect x="49" y="18" width="8" height="7" rx="1.5" fill="#DBEAFE" />
                {/* Wheels */}
                <circle cx="12" cy="33" r="5" fill="#1E293B" />
                <circle cx="12" cy="33" r="2" fill="#E2E8F0" />
                <circle cx="48" cy="33" r="5" fill="#1E293B" />
                <circle cx="48" cy="33" r="2" fill="#E2E8F0" />
                {/* GPS Antenna */}
                <line x1="10" y1="10" x2="10" y2="4" stroke="#F59E0B" strokeWidth="1.5" />
                <circle cx="10" cy="4" r="1.5" fill="#F59E0B" />
              </g>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
