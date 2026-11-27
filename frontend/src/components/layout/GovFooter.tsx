import React from 'react';
import { Phone, Mail, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCivic } from '../../context/CivicContext';

export const GovFooter: React.FC = () => {
  const { t } = useCivic();

  // Anand City 7 Proposed Fleet Service Wards (Concept Map Polygons)
  const anandCityWards = [
    { name: '01: Bakrol north', gu: '૦૧: બાકરોલ ઉત્તર', code: 'AMC-W01', color: '#5b8cb9' },
    { name: '02: Mota Bazaar • VV Nagar • Karamsad', gu: '૦૨: મોટા બજાર • વલ્લભ વિદ્યાનગર • કરમસદ', code: 'AMC-W02', color: '#c99a5e' },
    { name: '03: Mogri', gu: '૦૩: મોગરી', code: 'AMC-W03', color: '#6fa864' },
    { name: '04: Anand central north', gu: '૦૪: આણંદ મધ્ય ઉત્તર', code: 'AMC-W04', color: '#9882ba' },
    { name: '05: Gamdi / north-east', gu: '૦૫: ગામડી / ઉત્તર-પૂર્વ', code: 'AMC-W05', color: '#dd6868' },
    { name: '06: Jitodia', gu: '૦૬: જીતોડીયા', code: 'AMC-W06', color: '#4fa394' },
    { name: '07: AAU • Hadgood', gu: '૦૭: એ.એ.યુ. • હડગુડ', code: 'AMC-W07', color: '#db8251' },
  ];

  return (
    <footer className="w-full bg-[#10223d] text-slate-300 font-sans border-t-4 border-[#e87722]">
      {/* Main 4-Column Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: NagarSanchalan Civic Mission & Emblem */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded flex items-center justify-center flex-shrink-0 bg-white/10 p-1">
                <img src="/logo.png" alt="AMC Official Emblem" className="w-full h-full object-contain" />
              </div>
              <div>
                <h3 className="text-base font-black text-white tracking-wide">
                  NagarSanchalan
                </h3>
                <p className="text-[11px] text-amber-400 font-semibold">
                  નગર સંચાલન • AMC City Fleet OS
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Standardized municipal fleet automation portal for Anand City. Providing real-time telemetry, geofence audit compliance, dual-GPS verification, and uninterrupted civic services across Anand Municipal Corporation wards.
            </p>
            <div className="pt-2 text-[11px] text-slate-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              <span>NIC & Digital India Architecture Compliant</span>
            </div>
          </div>

          {/* Column 2: Anand City Municipal Wards (AMC City limits only) */}
          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-wider pb-2 mb-3 border-b border-slate-700/80 flex items-center justify-between">
              <span>{t('Anand City Municipal Wards', 'આણંદ શહેર મહાનગરપાલિકા વોર્ડ')}</span>
              <span className="text-[10px] text-amber-400 font-mono">AMC-CITY</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {anandCityWards.map((w) => (
                <div
                  key={w.code}
                  className="flex items-center justify-between p-1.5 rounded bg-slate-900/60 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-colors"
                >
                  <span className="font-medium truncate max-w-[110px]">{t(w.name, w.gu)}</span>
                  <span className="text-[10px] text-amber-400/80 font-mono flex-shrink-0">{w.code}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Column 3: Quick Links & Civic Portals */}
          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-wider pb-2 mb-3 border-b border-slate-700/80">
              {t('Civic Operations Portals', 'નાગરિક કામગીરી પોર્ટલ')}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/dashboard" className="hover:text-amber-300 flex items-center gap-1.5 transition-colors">
                  <span className="text-[#e87722]">›</span>
                  <span>{t('City Operations Console', 'શહેર ઓપરેશન્સ કન્સોલ')}</span>
                </Link>
              </li>
              <li>
                <Link to="/driver/portal" className="hover:text-amber-300 flex items-center gap-1.5 transition-colors">
                  <span className="text-[#e87722]">›</span>
                  <span>{t('Field Driver In-Cab Portal', 'ફીલ્ડ ડ્રાઈવર ઈન-કેબ પોર્ટલ')}</span>
                </Link>
              </li>
              <li>
                <Link to="/fuel-management" className="hover:text-amber-300 flex items-center gap-1.5 transition-colors">
                  <span className="text-[#e87722]">›</span>
                  <span>{t('City Fuel Consumption & Audits', 'ઇંધણ વપરાશ અને ઓડિટ')}</span>
                </Link>
              </li>
              <li>
                <Link to="/alerts" className="hover:text-amber-300 flex items-center gap-1.5 transition-colors">
                  <span className="text-[#e87722]">›</span>
                  <span>{t('Ward Corridor Alerts & Breakdowns', 'વોર્ડ ચેતવણીઓ અને બ્રેકડાઉન')}</span>
                </Link>
              </li>
              <li>
                <a
                  href="#advisory"
                  className="hover:text-amber-300 flex items-center gap-1.5 transition-colors"
                >
                  <span className="text-[#e87722]">›</span>
                  <span>{t('Municipal Commissioner Directives', 'મ્યુનિસિપલ કમિશનર માર્ગદર્શિકા')}</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Municipal Control Room Helpline & Contact */}
          <div className="space-y-3">
            <h4 className="text-xs font-black text-white uppercase tracking-wider pb-2 border-b border-slate-700/80">
              {t('Anand City Control Room', 'આણંદ શહેર કંટ્રોલ રૂમ')}
            </h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">
                    24x7 City Fleet Helpline
                  </div>
                  <a href="tel:02692260100" className="text-white font-bold font-mono text-sm hover:underline">
                    02692-260100
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">
                    Anand City Headquarters
                  </div>
                  <span className="text-slate-300 text-[11px] leading-tight block">
                    Anand Municipal Corporation Bhavan, Station Road, Anand City, Gujarat - 388001
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">
                    AMC City Fleet Dispatch
                  </div>
                  <span className="text-slate-300 font-mono text-[11px]">
                    fleet.control@anandcity.gov.in
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mandatory Disclaimer Ribbon */}
        <div className="mt-8 pt-6 border-t border-slate-800">
          <div className="p-3 bg-amber-950/40 border border-amber-800/60 rounded text-center">
            <p className="text-xs text-amber-200 font-medium">
              <strong>Mandatory Disclaimer:</strong> NagarSanchalan is a prototype system for municipal fleet operations in Anand City. Proposed for Anand Municipal Corporation (AMC). It is not an official government website.
            </p>
          </div>
        </div>

        {/* Bottom NIC Style Bar */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400">
          <div>
            © {new Date().getFullYear()} NagarSanchalan • Proposed for Anand Municipal Corporation (AMC - Anand City). All rights reserved.
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Security Audited (OWASP Top 10)</span>
            <span>•</span>
            <span>GIGW 3.0 Guidelines</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
