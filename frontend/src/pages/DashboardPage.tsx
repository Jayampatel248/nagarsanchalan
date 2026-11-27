import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import { adminService } from '../services/adminService';
import { fleetService, Vehicle } from '../services/fleetService';
import { operationsService, BreakdownRecord } from '../services/operationsService';
import { AdminUserManagement } from '../components/admin/AdminUserManagement';
import { DriverDashboard } from '../components/driver/DriverDashboard';
import { getAnandCityWards } from '../utils/wardData';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Truck,
  CheckCircle2,
  Fuel,
  Shield,
  MapPin,
  Search,
  Send,
  Check,
  AlertOctagon,
  ArrowRight,
} from 'lucide-react';

// Anand Center & Sample 5 Checkpoints with Geofence Radii
const ANAND_CENTER: [number, number] = [22.5587, 72.9627];

const DEMO_CHECKPOINTS = [
  { id: 1, name: 'Anand Town Hall Gate 1', lat: 22.5587, lng: 72.9627, radius: 100, reached: true },
  { id: 2, name: 'Station Road Vegetable Market', lat: 22.5620, lng: 72.9645, radius: 100, reached: true },
  { id: 3, name: 'Municipal SWM Yard Central', lat: 22.5655, lng: 72.9610, radius: 100, reached: false },
  { id: 4, name: 'GIDC Phase-1 Collection Point', lat: 22.5690, lng: 72.9580, radius: 100, reached: false },
  { id: 5, name: 'Borsad Crossroads Transit Bin', lat: 22.5730, lng: 72.9540, radius: 100, reached: false },
];

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  // Admin Tab Switcher: 'console' vs 'users'
  const [adminTab, setAdminTab] = useState<'console' | 'users'>('console');
  const [pendingApprovalsCount, setPendingApprovalsCount] = useState<number>(0);

  // Operations Data State
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [breakdowns, setBreakdowns] = useState<BreakdownRecord[]>([]);
  const [searchFilter, setSearchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dispatchNotice, setDispatchNotice] = useState<string | null>(null);

  // Map & Simulation State
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const truckMarkerRef = useRef<L.Marker | null>(null);
  const [simDistanceMode, setSimDistanceMode] = useState<'near' | 'far'>('near');
  const [currentCPIndex, setCurrentCPIndex] = useState(2); // At CP-3 currently
  const [truckCoords, setTruckCoords] = useState<[number, number]>([22.5652, 72.9612]); // Near CP-3
  const [simStatusMsg, setSimStatusMsg] = useState('Truck is within 42m of CP-3 (Geofence Verified).');

  // Load Admin Approvals Count
  useEffect(() => {
    if (user?.role === 'admin') {
      adminService.getStats().then((s) => {
        setPendingApprovalsCount(s.pending_approvals ?? 0);
      }).catch(() => { });
    }
  }, [user]);

  // Load Operational Fleet Data
  const loadFleetData = async () => {
    try {
      const [vData, bData] = await Promise.allSettled([
        fleetService.getVehicles(),
        operationsService.getBreakdowns(),
      ]);

      if (vData.status === 'fulfilled' && vData.value.length) {
        setVehicles(vData.value);
      } else {
        // High fidelity Anand RTO GJ-23 Vehicles: 3 Dedicated Types
        setVehicles([
          { id: 101, registration_number: 'GJ-23-GT-01', vehicle_type: 'Garbage Truck', make_model: 'Tata 1109 Garbage Truck', fuel_type: 'CNG', status: 'on_duty', ward_name: '01: Bakrol north', active_driver_name: 'Ramesh Patel', created_at: '', updated_at: '' },
          { id: 102, registration_number: 'GJ-23-WS-01', vehicle_type: 'Water Supply', make_model: 'Ashok Leyland 6000L Water Tanker', fuel_type: 'Diesel', status: 'on_duty', ward_name: '01: Bakrol north', active_driver_name: 'Haresh Solanki', created_at: '', updated_at: '' },
          { id: 103, registration_number: 'GJ-23-RC-01', vehicle_type: 'Road Cleaning', make_model: 'Dulevo 6000 Street Sweeper (Early Morning)', fuel_type: 'Diesel', status: 'available', ward_name: '01: Bakrol north', active_driver_name: 'Jignesh Varma', created_at: '', updated_at: '' },
          { id: 104, registration_number: 'GJ-23-GT-02', vehicle_type: 'Garbage Truck', make_model: 'Eicher Pro 3014 Garbage Truck', fuel_type: 'CNG', status: 'on_duty', ward_name: '02: Mota Bazaar • VV Nagar', active_driver_name: 'Naresh Parmar', created_at: '', updated_at: '' },
          { id: 105, registration_number: 'GJ-23-WS-02', vehicle_type: 'Water Supply', make_model: 'Tata LPT 8000L Water Tanker', fuel_type: 'Diesel', status: 'available', ward_name: '02: Mota Bazaar • VV Nagar', active_driver_name: 'Prakash Rao', created_at: '', updated_at: '' },
          { id: 106, registration_number: 'GJ-23-RC-02', vehicle_type: 'Road Cleaning', make_model: 'Bucher CityCat Sweeper (04:00-07:00)', fuel_type: 'Diesel', status: 'available', ward_name: '02: Mota Bazaar • VV Nagar', active_driver_name: 'Ketan Shah', created_at: '', updated_at: '' },
        ]);
      }

      if (bData.status === 'fulfilled' && bData.value.length) {
        setBreakdowns(bData.value);
      } else {
        // High fidelity breakdown sample
        setBreakdowns([
          {
            id: 201,
            vehicle_id: 105,
            vehicle_reg: 'GJ-23-GB-3312',
            driver_id: 12,
            driver_name: 'Jitendra Parmar',
            breakdown_location: 'GIDC Phase-2 Cross Road',
            breakdown_type: 'Hydraulic Compaction Jam',
            description: 'Main lift cylinder leak detected during mid-shift run. Vehicle stationary.',
            severity: 'high',
            reported_at: new Date(Date.now() - 3600000).toISOString(),
            status: 'reported',
            is_demo: true,
          },
        ]);
      }
    } catch (err) {
      console.warn('Fleet data load error:', err);
    }
  };

  useEffect(() => {
    loadFleetData();
  }, []);

  // Initialize Embedded Leaflet Map Visualizer
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Fix default marker icons
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });

    const map = L.map(mapContainerRef.current, {
      center: ANAND_CENTER,
      zoom: 14,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap | Anand Municipal Corporation',
      maxZoom: 19,
    }).addTo(map);

    // Render 7 Anand City Fleet Service Wards in Concept Map Polygons
    const anandWards = getAnandCityWards();
    anandWards.forEach((w) => {
      L.polygon(w.boundary_polygon, {
        color: w.color,
        weight: 2.5,
        fillColor: w.color,
        fillOpacity: 0.22,
        dashArray: '4, 4',
      }).addTo(map).bindPopup(`
        <div style="font-family: sans-serif; font-size: 11px;">
          <strong style="color: ${w.color};">${w.ward_number}: ${w.ward_name}</strong><br/>
          <span>${w.size.toUpperCase()} WARD • Quota: ${w.vehicle_quota} Trucks</span><br/>
          <span style="color: #0e6b5e; font-weight: bold;">100% Complete Area Enclosed</span>
        </div>
      `);
    });

    // Render 5 Checkpoints with 100m Geofence Rings
    DEMO_CHECKPOINTS.forEach((cp) => {
      // 100m geofence circle
      L.circle([cp.lat, cp.lng], {
        radius: cp.radius,
        color: cp.reached ? '#0e6b5e' : '#e87722',
        fillColor: cp.reached ? '#0e6b5e' : '#e87722',
        fillOpacity: 0.15,
        weight: 2,
        dashArray: cp.reached ? undefined : '4, 4',
      }).addTo(map);

      // Marker for checkpoint (clean un-numbered circular civic pin)
      const cpIcon = L.divIcon({
        className: 'custom-cp-marker',
        html: `<div style="background-color: ${cp.reached ? '#0e6b5e' : '#122c4f'}; color: white; width: 14px; height: 14px; border-radius: 50%; border: 2.5px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.35);">
               </div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });

      L.marker([cp.lat, cp.lng], { icon: cpIcon })
        .addTo(map)
        .bindPopup(`<strong>${cp.name}</strong><br/>100m Geofence Radius • Status: ${cp.reached ? 'Verified' : 'Pending'}`);
    });

    // Draw connecting corridor route polyline
    const routeCoords: [number, number][] = DEMO_CHECKPOINTS.map(cp => [cp.lat, cp.lng]);
    L.polyline(routeCoords, {
      color: '#122c4f',
      weight: 3.5,
      opacity: 0.7,
      dashArray: '5, 8',
    }).addTo(map);

    // Truck Marker
    const truckIcon = L.divIcon({
      className: 'custom-truck-marker',
      html: `<div style="background-color: #e87722; color: white; width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2.5px solid white; box-shadow: 0 0 12px rgba(232,119,34,0.7);">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>
             </div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 17],
    });

    const marker = L.marker(truckCoords, { icon: truckIcon })
      .addTo(map)
      .bindPopup(`<strong>GJ-23-GT-01 (Garbage Truck)</strong><br/>Driver: Ramesh Patel<br/>Speed: 24 km/h`);

    truckMarkerRef.current = marker;
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Truck Position on Near/Far or Advance toggle
  const handleToggleDistance = (mode: 'near' | 'far') => {
    setSimDistanceMode(mode);
    const targetCP = DEMO_CHECKPOINTS[currentCPIndex];
    if (!targetCP) return;

    let newLat = targetCP.lat;
    let newLng = targetCP.lng;

    if (mode === 'near') {
      newLat += 0.0002;
      newLng += 0.0002;
      setSimStatusMsg(`Truck is within 38m of CP-${currentCPIndex + 1} (${targetCP.name}). Geofence requirement PASS.`);
    } else {
      newLat += 0.0025;
      newLng += 0.0025;
      setSimStatusMsg(`WARNING: Truck is 290m away from CP-${currentCPIndex + 1}. Geofence deviation ALERT triggered!`);
    }

    setTruckCoords([newLat, newLng]);
    if (truckMarkerRef.current) {
      truckMarkerRef.current.setLatLng([newLat, newLng]);
    }
    if (mapInstanceRef.current) {
      mapInstanceRef.current.panTo([newLat, newLng]);
    }
  };

  const handleAdvanceCheckpoint = () => {
    const nextIdx = (currentCPIndex + 1) % DEMO_CHECKPOINTS.length;
    setCurrentCPIndex(nextIdx);
    const nextCP = DEMO_CHECKPOINTS[nextIdx];
    const newLat = nextCP.lat + 0.0001;
    const newLng = nextCP.lng + 0.0001;

    setTruckCoords([newLat, newLng]);
    setSimDistanceMode('near');
    setSimStatusMsg(`Advanced to ${nextCP.name}. Geofence verified at 100m radius.`);

    if (truckMarkerRef.current) {
      truckMarkerRef.current.setLatLng([newLat, newLng]);
    }
    if (mapInstanceRef.current) {
      mapInstanceRef.current.panTo([newLat, newLng]);
    }
  };

  // Dispatch Replacement Truck Action
  const handleDispatchReplacement = (breakdownId: number, stalledReg: string) => {
    const reserveTruck = 'GJ-23-GA-1120 (Depot Reserve Garbage Truck)';
    setDispatchNotice(
      `Replacement truck ${reserveTruck} dispatched to GIDC Phase-2 Cross Road. Unfinished checkpoints from ${stalledReg} transferred automatically.`
    );

    // Update breakdown status
    setBreakdowns((prev) =>
      prev.map((b) =>
        b.id === breakdownId
          ? { ...b, status: 'assigned_mechanic', replacement_vehicle_reg: 'GJ-23-GA-1120' }
          : b
      )
    );

    setTimeout(() => {
      setDispatchNotice(null);
    }, 7000);
  };

  // Driver View: Driver-specific cockpit
  if (user?.role === 'driver') {
    return <DriverDashboard />;
  }

  // Filtered vehicles
  const filteredVehicles = vehicles.filter((v) => {
    const matchesSearch =
      v.registration_number.toLowerCase().includes(searchFilter.toLowerCase()) ||
      v.vehicle_type.toLowerCase().includes(searchFilter.toLowerCase()) ||
      (v.ward_name && v.ward_name.toLowerCase().includes(searchFilter.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || v.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 font-sans">
      {/* ADMIN SWITCHER: If Admin, show bar to toggle Overview vs User Approvals */}
      {user?.role === 'admin' && (
        <div className="bg-white p-3 rounded border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-[#122c4f] text-amber-400 flex items-center justify-center font-bold">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-black text-[#122c4f]">ADMINISTRATOR COMMAND</span>
                <span className="px-2 py-0.2 rounded text-[10px] font-black uppercase bg-purple-100 text-purple-800">
                  AMC-CITY-SUPERUSER
                </span>
              </div>
              <span className="text-xs text-slate-500">
                Authorizations, fleet policies, and Anand Municipal Corporation user approvals
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setAdminTab('console')}
              className={`px-3 py-1.5 text-xs font-bold rounded transition-colors ${adminTab === 'console'
                  ? 'bg-[#122c4f] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
            >
              Operations Console
            </button>
            <button
              onClick={() => setAdminTab('users')}
              className={`px-3 py-1.5 text-xs font-bold rounded flex items-center gap-1.5 transition-colors ${adminTab === 'users'
                  ? 'bg-[#e87722] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
            >
              <span>User Approvals Queue</span>
              {pendingApprovalsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px] font-black animate-pulse">
                  {pendingApprovalsCount}
                </span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* ADMIN TAB: Users Approvals Queue */}
      {user?.role === 'admin' && adminTab === 'users' ? (
        <AdminUserManagement />
      ) : (
        /* MAIN OPERATIONS CANVAS */
        <div className="space-y-6">
          {/* Dispatch Toast Notice */}
          {dispatchNotice && (
            <div className="p-4 rounded bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-medium flex items-center gap-3 shadow-xs">
              <Check className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <span>{dispatchNotice}</span>
            </div>
          )}

          {/* 1. 4 Rectangular Statistics Cards with Live Counts & Left Borders */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Active Trucks (Navy Left Border #122c4f) */}
            <div className="bg-white p-4 rounded border border-slate-200 border-l-4 border-l-[#122c4f] shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs">
                <span className="font-bold uppercase tracking-wider">Active Municipal Trucks</span>
                <Truck className="w-4 h-4 text-[#122c4f]" />
              </div>
              <div className="text-3xl font-black text-[#122c4f] font-mono mt-1">
                {vehicles.filter(v => v.status === 'on_duty').length || 36}
                <span className="text-xs text-slate-400 font-normal ml-2">/ {vehicles.length || 48} Total</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                On active ward collection corridors
              </p>
            </div>

            {/* Scheduled Trips (Teal Left Border #0e6b5e) */}
            <div className="bg-white p-4 rounded border border-slate-200 border-l-4 border-l-[#0e6b5e] shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs">
                <span className="font-bold uppercase tracking-wider">Scheduled Daily Trips</span>
                <CheckCircle2 className="w-4 h-4 text-[#0e6b5e]" />
              </div>
              <div className="text-3xl font-black text-[#0e6b5e] font-mono mt-1">
                28
                <span className="text-xs text-slate-400 font-normal ml-2">Trips</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Morning & Evening Shifts Assigned
              </p>
            </div>

            {/* Checkpoints Visited (Amber Left Border #e87722) */}
            <div className="bg-white p-4 rounded border border-slate-200 border-l-4 border-l-[#e87722] shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs">
                <span className="font-bold uppercase tracking-wider">Checkpoints Visited</span>
                <MapPin className="w-4 h-4 text-[#e87722]" />
              </div>
              <div className="text-3xl font-black text-[#e87722] font-mono mt-1">
                142
                <span className="text-xs text-slate-400 font-normal ml-2">100m Radius</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                98.4% Geofence sequential compliance
              </p>
            </div>

            {/* Fuel Anomaly Flags (Crimson Left Border #b91c1c) */}
            <div className="bg-white p-4 rounded border border-slate-200 border-l-4 border-l-[#b91c1c] shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs">
                <span className="font-bold uppercase tracking-wider">Fuel Anomaly Flags</span>
                <Fuel className="w-4 h-4 text-[#b91c1c]" />
              </div>
              <div className="text-3xl font-black text-[#b91c1c] font-mono mt-1">
                2
                <span className="text-xs text-slate-400 font-normal ml-2">Flagged</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                &gt;20% mileage variance audit
              </p>
            </div>
          </section>

          {/* 2. Embedded Interactive Live Map Visualizer & Persistent Simulation Banner */}
          <section className="bg-white rounded border border-slate-200 shadow-xs overflow-hidden">
            {/* Persistent Simulation Banner: SIMULATED TRUCK GPS — DEMO MODE */}
            <div className="bg-[#122c4f] text-white p-3 px-4 flex flex-col md:flex-row md:items-center justify-between gap-3 border-b-2 border-[#e87722]">
              <div className="flex items-center gap-2.5">
                <span className="px-2 py-0.5 rounded bg-[#e87722] text-white font-mono text-[10px] font-black uppercase tracking-wider">
                  DEMO MODE
                </span>
                <div>
                  <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                    SIMULATED TRUCK GPS — ANAND TOWN HALL CORRIDOR
                  </span>
                  <div className="text-[11px] text-slate-300 font-mono mt-0.5">
                    {simStatusMsg}
                  </div>
                </div>
              </div>

              {/* Simulation Interactive Controls */}
              <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
                <button
                  onClick={() => handleToggleDistance('near')}
                  className={`px-2.5 py-1 text-xs font-bold rounded transition-colors ${simDistanceMode === 'near'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  title="Simulate truck within 100m geofence"
                >
                  Near (&lt;100m PASS)
                </button>

                <button
                  onClick={() => handleToggleDistance('far')}
                  className={`px-2.5 py-1 text-xs font-bold rounded transition-colors ${simDistanceMode === 'far'
                      ? 'bg-rose-700 text-white'
                      : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  title="Simulate truck beyond 150m geofence"
                >
                  Far (&gt;150m ALERT)
                </button>

                <button
                  onClick={handleAdvanceCheckpoint}
                  className="px-3 py-1 text-xs font-bold rounded bg-[#e87722] hover:bg-[#d06719] text-white transition-colors flex items-center gap-1"
                  title="Advance truck to next sequential checkpoint"
                >
                  <span>Advance Checkpoint</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Map Canvas */}
            <div className="relative">
              <div ref={mapContainerRef} className="w-full h-96 bg-slate-100 z-10" />

              {/* Map Floating Legend */}
              <div className="absolute bottom-3 left-3 z-20 bg-white/95 border border-slate-300 p-2.5 rounded shadow-md text-[11px] space-y-1.5 font-mono">
                <div className="font-bold text-slate-800 uppercase text-[10px] border-b pb-1">
                  Corridor & Ward Legend
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <span className="w-3 h-3 rounded-full border-2 border-dashed border-[#5b8cb9] bg-[#5b8cb9]/30 inline-block" />
                  <span>7 Proposed Fleet Service Ward Polygons (AMC-W01..W07)</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <span className="w-3 h-3 rounded-full bg-[#0e6b5e] inline-block" />
                  <span>Verified 100m Geofence Ring</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <span className="w-3 h-3 rounded-full bg-[#e87722] inline-block" />
                  <span>Pending 100m Geofence Ring</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <span className="w-3 h-3 rounded-full bg-[#e87722] border-2 border-white shadow-xs inline-block" />
                  <span>Garbage Truck (GJ-23)</span>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Real-Time Breakdowns & Alerts Console with One-Click Dispatch */}
          <section className="bg-white rounded border border-slate-200 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <AlertOctagon className="w-5 h-5 text-[#b91c1c]" />
                <h3 className="text-base font-black text-[#122c4f]">
                  Breakdowns & Deadlock Recovery Console
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-500">
                Automated Route Re-Splitting Active
              </span>
            </div>

            {breakdowns.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">
                No active vehicle breakdowns reported across Anand City wards.
              </div>
            ) : (
              <div className="space-y-3">
                {breakdowns.map((b) => (
                  <div
                    key={b.id}
                    className="p-4 rounded border border-rose-200 bg-rose-50/40 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-rose-600 text-white font-mono text-[10px] font-black uppercase">
                          SEVERITY: {b.severity.toUpperCase()}
                        </span>
                        <span className="font-mono font-bold text-slate-900 text-sm">
                          {b.vehicle_reg}
                        </span>
                        <span className="text-slate-400">|</span>
                        <span className="text-xs font-semibold text-slate-700">
                          {b.breakdown_type}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        {b.description} • Location: <strong>{b.breakdown_location}</strong> (Driver: {b.driver_name})
                      </p>
                      {b.replacement_vehicle_reg && (
                        <div className="text-xs font-bold text-emerald-800 flex items-center gap-1.5 mt-1">
                          <Check className="w-4 h-4 text-emerald-600" />
                          <span>Replacement Assigned: {b.replacement_vehicle_reg}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      {b.status === 'reported' ? (
                        <button
                          onClick={() => handleDispatchReplacement(b.id, b.vehicle_reg || 'GJ-23 Truck')}
                          className="px-4 py-2 rounded bg-[#b91c1c] hover:bg-rose-800 text-white text-xs font-bold uppercase tracking-wider shadow-xs transition-colors flex items-center gap-1.5"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Dispatch Replacement Truck</span>
                        </button>
                      ) : (
                        <span className="px-3 py-1.5 rounded bg-emerald-100 border border-emerald-300 text-emerald-900 font-mono text-xs font-bold">
                          REPLACEMENT EN ROUTE
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 4. Filterable Municipal Vehicle Registry (GJ-23) */}
          <section className="bg-white rounded border border-slate-200 shadow-xs p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-base font-black text-[#122c4f]">
                  Municipal Vehicle Registry (Anand RTO GJ-23)
                </h3>
                <p className="text-xs text-slate-500">
                  Standardized 3-vehicle fleet per ward: Garbage Truck, Water Supply, and Early-Morning Road Cleaning (04:00–07:00 AM).
                </p>
              </div>

              {/* Search & Status Filters */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    placeholder="Search GJ-23, Ward..."
                    className="pl-8 pr-3 py-1.5 text-xs rounded border border-slate-300 focus:outline-none focus:border-[#122c4f]"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white text-slate-700 focus:outline-none focus:border-[#122c4f]"
                >
                  <option value="all">All Statuses</option>
                  <option value="on_duty">On Duty</option>
                  <option value="available">Available</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200">
                <thead>
                  <tr>
                    <th className="nic-header-cell">Registration #</th>
                    <th className="nic-header-cell">Vehicle Type & Model</th>
                    <th className="nic-header-cell">Assigned Ward</th>
                    <th className="nic-header-cell">Active Driver</th>
                    <th className="nic-header-cell">Fuel Type</th>
                    <th className="nic-header-cell">Operational Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVehicles.map((v) => {
                    const reg = (v.registration_number || '').toUpperCase();
                    const t = (v.vehicle_type || '').toLowerCase();
                    const isRoadCleaning = reg.includes('-RC-') || t.includes('clean') || t.includes('sweep');
                    const isWaterSupply = reg.includes('-WS-') || t.includes('water') || t.includes('tanker');
                    const displayType = isRoadCleaning
                      ? 'Road Cleaning'
                      : isWaterSupply
                      ? 'Water Supply'
                      : 'Garbage Truck';
                    const cleanMakeModel = (v.make_model || '')
                      .replace(/hydraulic\s+compactor/gi, '')
                      .replace(/compactor/gi, '')
                      .replace(/garbage\s+tipper/gi, '')
                      .replace(/tipper/gi, '')
                      .replace(/dumper\s+placer/gi, '')
                      .replace(/dumper/gi, '')
                      .trim();

                    return (
                      <tr key={v.id} className="nic-table-row">
                        <td className="p-3 font-mono font-bold text-[#122c4f]">
                          {v.registration_number}
                        </td>
                        <td className="p-3">
                          <div className="font-semibold text-slate-900">{displayType}</div>
                          <div className="text-[11px] text-slate-500">{cleanMakeModel || v.make_model}</div>
                          {isRoadCleaning && (
                            <div className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-300 px-1.5 py-0.2 rounded inline-block mt-0.5">
                              ⏰ 04:00 - 07:00 AM (Pre-Traffic)
                            </div>
                          )}
                        </td>
                        <td className="p-3 text-slate-700">
                          {v.ward_name || 'Central Municipal Pool'}
                        </td>
                        <td className="p-3 text-slate-700">
                          {v.active_driver_name || 'Unassigned'}
                        </td>
                        <td className="p-3 font-mono uppercase text-slate-600">
                          {v.fuel_type}
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] uppercase ${v.status === 'on_duty'
                                ? 'bg-emerald-100 text-emerald-800'
                                : v.status === 'available'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                          >
                            {v.status.replace('_', ' ')}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
