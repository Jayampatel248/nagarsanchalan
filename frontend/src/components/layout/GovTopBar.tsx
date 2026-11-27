import React from 'react';

export const GovTopBar: React.FC = () => {
  return (
    <div className="w-full font-sans">
      {/* 1. Indian National Tricolor Ribbon: 3.5px horizontal strip */}
      <div
        className="w-full h-[3.5px]"
        style={{
          background: 'linear-gradient(to right, #ff9933 0%, #ff9933 33.3%, #ffffff 33.3%, #ffffff 66.6%, #138808 66.6%, #138808 100%)',
        }}
        aria-hidden="true"
      />

      {/* 2. Top Telemetry Strip (#0a192f) */}
      <div className="bg-[#0a192f] text-slate-200 text-xs py-1.5 px-4 sm:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          {/* Live blinking green pulse dot + Anand City Municipal Network */}
          <div className="flex items-center gap-2.5 text-[11px] font-semibold tracking-wide">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-white font-bold tracking-wider uppercase">
              ANAND CITY MUNICIPAL NETWORK
            </span>
            <span className="text-slate-500 hidden md:inline">|</span>
            <span className="text-amber-400 hidden md:inline">
              AMC Urban Ward Fleet Active
            </span>
          </div>

          <div className="text-[11px] text-slate-400 font-mono hidden sm:block">
            Official E-Governance Telemetry Portal
          </div>
        </div>
      </div>

      {/* 3. Official Masthead (#ffffff) */}
      <div className="bg-white border-b border-slate-200 py-3.5 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Official Crest & Bilingual Branding */}
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-md flex items-center justify-center flex-shrink-0">
              <img
                src="/logo.png"
                alt="Anand Municipal Corporation Official Emblem"
                className="w-full h-full object-contain drop-shadow-sm"
              />
            </div>

            {/* Titles */}
            <div>
              <div className="flex items-baseline gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-[#122c4f] tracking-tight">
                  NagarSanchalan
                </h1>
                <span className="text-xs sm:text-sm font-semibold text-slate-600">
                  (नगर संचालन / નગર સંચાલન)
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5 font-medium leading-relaxed">
                Smart Municipal Fleet Management System • Anand Municipal Corporation (Anand City)
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
