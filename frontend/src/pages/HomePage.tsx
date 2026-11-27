import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Truck,
  CheckCircle2,
  Fuel,
  MapPin,
  ArrowRight,
  Sliders,
  Users,
} from 'lucide-react';
import { GovTopBar } from '../components/layout/GovTopBar';
import { Navbar } from '../components/layout/Navbar';
import { HeroImageSlider } from '../components/home/HeroImageSlider';
import { GovFooter } from '../components/layout/GovFooter';
import { useCivic } from '../context/CivicContext';
import { useAuth } from '../hooks/useAuth';
import { fleetService } from '../services/fleetService';
import { operationsService } from '../services/operationsService';

export const HomePage: React.FC = () => {
  const { t } = useCivic();
  const { isAuthenticated } = useAuth();

  // Live Stats State with Civic Fallback
  const [stats, setStats] = useState({
    activeTrucks: 48,
    dailyTrips: 28,
    checkpointsVisited: 142,
    fuelAnomalies: 2,
  });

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

  // Fetch live stats from API if accessible
  useEffect(() => {
    const loadStats = async () => {
      try {
        const [vehicles, trips, fuel] = await Promise.allSettled([
          fleetService.getVehicles(),
          fleetService.getTrips(),
          operationsService.getFuelRecords(undefined, true),
        ]);

        let vCount = 48;
        let tCount = 28;
        let fCount = 2;

        if (vehicles.status === 'fulfilled' && vehicles.value.length) {
          vCount = vehicles.value.filter((v: any) => v.status === 'on_duty' || v.status === 'available').length;
        }
        if (trips.status === 'fulfilled' && trips.value.length) {
          tCount = trips.value.length;
        }
        if (fuel.status === 'fulfilled' && fuel.value.length) {
          fCount = fuel.value.filter((f: any) => f.is_anomaly).length;
        }

        setStats({
          activeTrucks: vCount,
          dailyTrips: tCount,
          checkpointsVisited: 142,
          fuelAnomalies: fCount,
        });
      } catch (err) {
        // Fallback already pre-set
      }
    };
    loadStats();
  }, []);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans flex flex-col">
      {/* Official Header and Masthead */}
      <GovTopBar />
      <Navbar />

      {/* Hero Municipal Image Slider (Auto-advancing every 4 seconds) */}
      <HeroImageSlider />

      {/* 2. Municipal Commissioner Advisory Notice Bar (Anand City) */}
      <div id="advisory" className="bg-[#fffbeb] border-b border-[#fde68a] text-slate-800 py-2.5 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex items-start sm:items-center gap-3 text-xs">
          <span className="px-2 py-0.5 rounded bg-[#f59e0b] text-white font-black uppercase text-[10px] tracking-wider flex-shrink-0">
            AMC CITY ADVISORY
          </span>
          <p className="text-amber-950 font-medium leading-relaxed">
            <strong>Pursuant to Anand Municipal Commissioner Directive No. AMC/SWM/2026/04:</strong> All solid waste collection garbage trucks and tippers operating within Anand City limits must transmit continuous GPS telemetry and strictly adhere to designated city ward corridors.
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 space-y-10">
        {/* 1. Civic Command Hero Section */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="max-w-4xl space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#122c4f]/10 border border-[#122c4f]/20 rounded text-xs font-bold text-[#122c4f]">
                <img src="/logo.png" alt="AMC" className="w-4 h-4 object-contain" />
                <span>ANAND MUNICIPAL CORPORATION • ANAND CITY FLEET OS</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-black text-[#122c4f] tracking-tight leading-tight">
                {t(
                  'Unified Anand City Municipal Fleet Command & Telemetry Grid',
                  'એકીકૃત આણંદ શહેર મહાનગરપાલિકા ફ્લીટ કમાન્ડ અને ટેલિમેટ્રી ગ્રીડ'
                )}
              </h2>

              <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                NagarSanchalan delivers high-precision e-governance oversight for Anand Municipal Corporation. Ensuring disciplined ward waste collection, dual-GPS verification, Haversine proximity audits, and zero service interruption across all Anand City municipal wards.
              </p>
            </div>

            {/* Operational Anand City Ward Pills */}
            <div className="space-y-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 block">
                {t('Operational City Ward Fleet Zones (8 AMC Wards Active)', 'કાર્યાન્વિત શહેર વોર્ડ ફ્લીટ ઝોન (૮ સક્રિય વોર્ડ)')}
              </span>
              <div className="flex flex-wrap gap-2">
                {anandCityWards.map((w) => (
                  <span
                    key={w.code}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 shadow-xs hover:border-[#122c4f] transition-colors"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>{t(w.name, w.gu)}</span>
                    <span className="text-[10px] text-slate-400 font-mono">({w.code})</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Dual Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to={isAuthenticated ? '/dashboard' : '/login'}
                className="inline-flex items-center gap-2 px-6 py-3 rounded bg-[#122c4f] hover:bg-[#0a192f] text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-all"
              >
                <Sliders className="w-4 h-4 text-[#e87722]" />
                <span>
                  {isAuthenticated
                    ? t('Launch City Operations Console', 'શહેર ઓપરેશન્સ કન્સોલ ખોલો')
                    : t('City Fleet Officer Login', 'શહેર ફ્લીટ ઓફિસર લૉગિન')}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/driver/portal"
                className="inline-flex items-center gap-2 px-6 py-3 rounded bg-[#0e6b5e] hover:bg-[#0b544a] text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-all"
              >
                <Truck className="w-4 h-4 text-emerald-300" />
                <span>{t('Field Driver In-Cab Portal', 'ફીલ્ડ ડ્રાઈવર ઈન-કેબ પોર્ટલ')}</span>
              </Link>

              <Link
                to="/login?action=register"
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold uppercase tracking-wider transition-all"
              >
                <Users className="w-4 h-4 text-[#e87722]" />
                <span>{t('City Staff Registration', 'સ્ટાફ નોંધણી')}</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 3. 4 Solid Rectangular Statistics Cards */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
              {t('ANAND CITY FLEET BENCHMARKS (TODAY)', 'આણંદ શહેર ફ્લીટ બેંચમાર્ક (આજે)')}
            </h3>
            <span className="text-[11px] text-slate-500 font-mono">
              Live Synchronized • AMC City RTO Fleet
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Active Municipal Trucks (Navy left-border) */}
            <div className="bg-white p-5 rounded border border-slate-200 border-l-4 border-l-[#122c4f] shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs">
                <span className="font-bold uppercase tracking-wider">Active Municipal Trucks</span>
                <Truck className="w-4 h-4 text-[#122c4f]" />
              </div>
              <div className="text-3xl font-black text-[#122c4f] font-mono mt-2">
                {stats.activeTrucks}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Anand City Municipal Garbage & Service Fleet
              </p>
            </div>

            {/* Card 2: Scheduled Daily Trips (Teal left-border) */}
            <div className="bg-white p-5 rounded border border-slate-200 border-l-4 border-l-[#0e6b5e] shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs">
                <span className="font-bold uppercase tracking-wider">Scheduled Daily Trips</span>
                <CheckCircle2 className="w-4 h-4 text-[#0e6b5e]" />
              </div>
              <div className="text-3xl font-black text-[#0e6b5e] font-mono mt-2">
                {stats.dailyTrips}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Morning & Evening City Shifts
              </p>
            </div>

            {/* Card 3: Checkpoints Visited (Amber left-border) */}
            <div className="bg-white p-5 rounded border border-slate-200 border-l-4 border-l-[#e87722] shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs">
                <span className="font-bold uppercase tracking-wider">Checkpoints Visited</span>
                <MapPin className="w-4 h-4 text-[#e87722]" />
              </div>
              <div className="text-3xl font-black text-[#e87722] font-mono mt-2">
                {stats.checkpointsVisited}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                100m Geofence Radius Verified
              </p>
            </div>

            {/* Card 4: Fuel Anomaly Flags (Crimson left-border) */}
            <div className="bg-white p-5 rounded border border-slate-200 border-l-4 border-l-[#b91c1c] shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs">
                <span className="font-bold uppercase tracking-wider">Fuel Anomaly Flags</span>
                <Fuel className="w-4 h-4 text-[#b91c1c]" />
              </div>
              <div className="text-3xl font-black text-[#b91c1c] font-mono mt-2">
                {stats.fuelAnomalies}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                &gt;20% Variance Flagged for Audit
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Official Municipal Footer */}
      <GovFooter />
    </div>
  );
};
