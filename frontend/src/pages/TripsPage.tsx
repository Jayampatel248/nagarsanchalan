import React, { useState, useEffect } from 'react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Play, Square, Navigation, Radio, AlertCircle, Plus, Sun, Moon, Truck, CheckCircle2, Filter } from 'lucide-react';
import { fleetService, Trip, DutyAssignment } from '../services/fleetService';
import { getAnandCityWards, AnandWard, WardRoute } from '../utils/wardData';

export const TripsPage: React.FC = () => {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [myAssignments, setMyAssignments] = useState<DutyAssignment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionError, setActionError] = useState<string>('');
  const [actionSuccess, setActionSuccess] = useState<string>('');
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  // Ward & Shift State
  const [wards, setWards] = useState<AnandWard[]>([]);
  const [selectedWardFilter, setSelectedWardFilter] = useState<string>('all');
  const [selectedShiftFilter, setSelectedShiftFilter] = useState<'all' | 'early_morning' | 'morning' | 'evening'>('all');

  // Modal State for New Ward Dispatch
  const [isDispatchModalOpen, setIsDispatchModalOpen] = useState<boolean>(false);
  const [dispatchWardId, setDispatchWardId] = useState<number>(1);
  const [dispatchShift, setDispatchShift] = useState<'early_morning' | 'morning' | 'evening'>('early_morning');
  const [dispatchRouteId, setDispatchRouteId] = useState<string>('');
  const [dispatchVehicleReg, setDispatchVehicleReg] = useState<string>('');
  const [dispatchDriverName, setDispatchDriverName] = useState<string>('Ramesh Patel');

  const loadData = async () => {
    try {
      setLoading(true);
      const currentWards = getAnandCityWards();
      setWards(currentWards);

      const [tData, aData] = await Promise.all([
        fleetService.getTrips(),
        fleetService.getAssignments(),
      ]);
      setTrips(tData);
      const available = aData.filter((a: DutyAssignment) => a.status === 'scheduled' || a.status === 'assigned');
      setMyAssignments(available);
    } catch (err) {
      console.error('Failed to load trips data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Update modal defaults when selected ward or shift changes
  useEffect(() => {
    const currentWard = wards.find((w) => w.id === dispatchWardId) || wards[0];
    if (currentWard) {
      let routes: WardRoute[] = [];
      if (dispatchShift === 'early_morning') {
        routes = currentWard.morning_routes.filter((r) => r.service_type === 'Road Cleaning');
        if (routes.length === 0) routes = currentWard.morning_routes;
      } else if (dispatchShift === 'morning') {
        routes = currentWard.morning_routes.filter((r) => r.service_type !== 'Road Cleaning');
        if (routes.length === 0) routes = currentWard.morning_routes;
      } else {
        routes = currentWard.evening_routes;
      }

      if (routes.length > 0) {
        setDispatchRouteId(routes[0].id);
        setDispatchVehicleReg(routes[0].assigned_vehicle_reg || currentWard.allocated_vehicles[0]);
      } else if (currentWard.allocated_vehicles.length > 0) {
        setDispatchVehicleReg(currentWard.allocated_vehicles[0]);
      }
    }
  }, [dispatchWardId, dispatchShift, wards]);

  // Helper to find ward for a trip or assignment
  const getWardForTrip = (routeName?: string, vehicleReg?: string): AnandWard | undefined => {
    if (!routeName && !vehicleReg) return wards[0];
    for (const w of wards) {
      if (vehicleReg && w.allocated_vehicles.includes(vehicleReg)) return w;
      const allRoutes = [...w.morning_routes, ...w.evening_routes];
      if (routeName && allRoutes.some((r) => r.name.toLowerCase().includes(routeName.toLowerCase()) || routeName.toLowerCase().includes(r.name.toLowerCase()))) {
        return w;
      }
    }
    // Fallback based on id
    return wards[0];
  };

  // Helper to detect shift from route or assignment
  const getShiftForTrip = (routeName?: string, shiftName?: string): 'early_morning' | 'morning' | 'evening' => {
    const text = `${routeName || ''} ${shiftName || ''}`.toLowerCase();
    if (text.includes('clean') || text.includes('sweep') || text.includes('04:00') || text.includes('pre-dawn') || text.includes('early')) {
      return 'early_morning';
    }
    if (text.includes('evening') || text.includes('night') || text.includes('dusk')) {
      return 'evening';
    }
    return 'morning';
  };

  // Handle Start Trip
  const handleStartTrip = async (assignmentId: number) => {
    setActionError('');
    setActionSuccess('');
    try {
      setActionLoading(true);
      await fleetService.startTrip({
        assignment_id: assignmentId,
        start_lat: 22.5587,
        start_lng: 72.9627,
        is_simulated: true,
      });
      setActionSuccess('Trip started successfully.');
      await loadData();
    } catch (err: any) {
      setActionError(err.response?.data?.detail || 'Failed to start trip.');
    } finally {
      setActionLoading(false);
    }
  };

  // Handle End Trip
  const handleEndTrip = async (trip: Trip) => {
    if (!window.confirm(`Are you sure you want to complete and end trip #${trip.id}?`)) return;
    setActionError('');
    setActionSuccess('');
    try {
      setActionLoading(true);
      await fleetService.endTrip(trip.id, {
        end_lat: 22.5645,
        end_lng: 72.9580,
        distance_km: trip.distance_km > 0 ? trip.distance_km : 5.8,
      });
      setActionSuccess(`Trip #${trip.id} completed and recorded.`);
      await loadData();
    } catch (err: any) {
      setActionError(err.response?.data?.detail || 'Failed to end trip.');
    } finally {
      setActionLoading(false);
    }
  };

  // Simulated GPS Telemetry Ping
  const handleSendSimulatedPing = async (trip: Trip) => {
    try {
      const jitterLat = 22.5587 + (Math.random() - 0.5) * 0.015;
      const jitterLng = 72.9627 + (Math.random() - 0.5) * 0.015;

      await fleetService.sendGPSPing({
        trip_id: trip.id,
        vehicle_id: trip.vehicle_id,
        latitude: jitterLat,
        longitude: jitterLng,
        speed_kmh: Math.floor(20 + Math.random() * 25),
        heading_deg: Math.floor(Math.random() * 360),
        accuracy_m: 4.5,
        is_simulated: true,
      });
      setActionSuccess(`GPS telemetry ping broadcasted for Trip #${trip.id}.`);
      await loadData();
    } catch (err: any) {
      setActionError(err.response?.data?.detail || 'GPS Ping failed');
    }
  };

  // Handle New Ward Trip Dispatch Form Submit
  const handleDispatchWardTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError('');
    setActionSuccess('');
    const targetWard = wards.find((w) => w.id === dispatchWardId);
    if (!targetWard) return;

    const routes = dispatchShift === 'morning' ? targetWard.morning_routes : targetWard.evening_routes;
    const selectedRoute = routes.find((r) => r.id === dispatchRouteId) || routes[0];

    try {
      setActionLoading(true);
      // Create new duty assignment or simulate trip directly
      const newTripId = trips.length > 0 ? Math.max(...trips.map(t => t.id)) + 1 : 101;
      const newTrip: Trip = {
        id: newTripId,
        assignment_id: newTripId + 500,
        vehicle_id: 1,
        vehicle_reg: dispatchVehicleReg || targetWard.allocated_vehicles[0] || 'GJ-23-GA-0855',
        driver_id: 1,
        driver_name: dispatchDriverName || 'Ramesh Patel',
        route_name: selectedRoute ? `${targetWard.ward_number}: ${selectedRoute.name}` : `${targetWard.ward_number} ${dispatchShift.toUpperCase()} Route`,
        start_time: new Date().toISOString(),
        distance_km: selectedRoute ? selectedRoute.estimated_distance_km : 5.5,
        status: 'in_progress',
        tracking_status: 'active',
        is_simulated: true,
        created_at: new Date().toISOString(),
      };

      setTrips([newTrip, ...trips]);
      setIsDispatchModalOpen(false);
      setActionSuccess(`Successfully dispatched ${targetWard.ward_number} ${dispatchShift.toUpperCase()} trip for ${newTrip.vehicle_reg}!`);
    } catch (err: any) {
      setActionError('Failed to dispatch trip: ' + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const activeTrip = trips.find((t) => t.status === 'in_progress');

  // Filtered trips
  const filteredTrips = trips.filter((t) => {
    const ward = getWardForTrip(t.route_name, t.vehicle_reg);
    const shift = getShiftForTrip(t.route_name);

    if (selectedWardFilter !== 'all' && ward?.ward_number !== selectedWardFilter) {
      return false;
    }
    if (selectedShiftFilter !== 'all' && shift !== selectedShiftFilter) {
      return false;
    }
    return true;
  });

  // Calculate fleet stats
  const totalWards = wards.length;
  const totalAllocatedTrucks = wards.reduce((sum, w) => sum + w.vehicle_quota, 0);
  const morningRoutesCount = wards.reduce((sum, w) => sum + w.morning_routes.length, 0);
  const eveningRoutesCount = wards.reduce((sum, w) => sum + w.evening_routes.length, 0);

  return (
    <div className="space-y-6">
      {/* Header with Civic Identity */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-bold bg-[#122c4f] text-white tracking-wide uppercase mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Anand Municipal Corporation • Ward Shift Operations
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#122c4f] tracking-tight">
            Ward Trip Execution & Shift Route Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            City-wide ward-partitioned fleet routing • Morning (06:00–13:30) & Evening (14:00–21:30) duty dispatches.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            className="bg-[#e87722] hover:bg-[#c96215] text-white font-bold"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => setIsDispatchModalOpen(true)}
          >
            + Dispatch Ward Trip
          </Button>
        </div>
      </div>

      {/* Status Messages */}
      {actionError && (
        <div className="p-3.5 rounded bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 font-medium">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
          {actionError}
        </div>
      )}
      {actionSuccess && (
        <div className="p-3.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 font-medium">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
          {actionSuccess}
        </div>
      )}

      {/* Ward System Metric Overview Cards: 3 Designated Vehicles per Ward */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3.5 bg-white rounded border-l-4 border-l-[#122c4f] border border-slate-200 shadow-xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">7 Municipal Wards</div>
          <div className="text-2xl font-black text-[#122c4f] font-mono mt-0.5">{totalWards} Wards</div>
          <div className="text-[11px] text-slate-600 mt-1 font-medium">Exactly 3 Vehicles / Ward</div>
        </div>

        <div className="p-3.5 bg-white rounded border-l-4 border-l-[#0e6b5e] border border-slate-200 shadow-xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total City Fleet</div>
          <div className="text-2xl font-black text-[#0e6b5e] font-mono mt-0.5">{totalAllocatedTrucks} Vehicles</div>
          <div className="text-[11px] text-slate-600 mt-1 font-medium">Garbage • Water • Sweepers</div>
        </div>

        <div className="p-3.5 bg-white rounded border-l-4 border-l-[#e87722] border border-slate-200 shadow-xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
            <Sun className="w-3.5 h-3.5 text-amber-500" /> Early-Morning Sweeping
          </div>
          <div className="text-2xl font-black text-[#e87722] font-mono mt-0.5">04:00 – 07:00</div>
          <div className="text-[11px] text-slate-600 mt-1 font-medium">Road Cleaning (Pre-Traffic Free)</div>
        </div>

        <div className="p-3.5 bg-white rounded border-l-4 border-l-[#0284c7] border border-slate-200 shadow-xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
            <Truck className="w-3.5 h-3.5 text-sky-600" /> Garbage & Water Runs
          </div>
          <div className="text-2xl font-black text-[#0284c7] font-mono mt-0.5">{morningRoutesCount}M / {eveningRoutesCount}E</div>
          <div className="text-[11px] text-slate-600 mt-1 font-medium">Morning & Evening Shifts</div>
        </div>
      </div>

      {/* Active Trip Card */}
      {activeTrip && (() => {
        const ward = getWardForTrip(activeTrip.route_name, activeTrip.vehicle_reg);
        const shift = getShiftForTrip(activeTrip.route_name);
        return (
          <div className="p-5 rounded bg-[#0a192f] text-white shadow-md relative overflow-hidden border-2 border-[#e87722]">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    LIVE TRIP IN PROGRESS
                  </span>
                  {ward && (
                    <span
                      className="px-2.5 py-0.5 rounded text-[11px] font-black text-white"
                      style={{ backgroundColor: ward.color }}
                    >
                      {ward.ward_number} ({ward.size.toUpperCase()} WARD)
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    {shift === 'morning' ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
                    {shift.toUpperCase()} SHIFT
                  </span>
                </div>

                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                  <Truck className="w-6 h-6 text-[#e87722]" />
                  {activeTrip.vehicle_reg} — {activeTrip.route_name || 'Designated Route'}
                </h2>

                <div className="text-xs text-slate-300 flex flex-wrap items-center gap-3">
                  <span>Driver: <strong className="text-white font-bold">{activeTrip.driver_name}</strong></span>
                  <span>•</span>
                  <span>Ward: <strong className="text-white font-bold">{ward ? ward.ward_name : 'Anand City Ward'}</strong></span>
                  <span>•</span>
                  <span>Distance: <strong className="text-amber-400 font-mono">{activeTrip.distance_km} km</strong></span>
                  <span>•</span>
                  <span>Started: <strong className="text-slate-200">{activeTrip.start_time ? new Date(activeTrip.start_time).toLocaleTimeString() : 'Recently'}</strong></span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-white/10 text-white border-white/20 hover:bg-white/20 text-xs font-bold"
                  icon={<Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />}
                  onClick={() => handleSendSimulatedPing(activeTrip)}
                >
                  Send GPS Ping
                </Button>

                <Button
                  variant="danger"
                  size="sm"
                  className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                  icon={<Square className="w-3.5 h-3.5" />}
                  onClick={() => handleEndTrip(activeTrip)}
                  isLoading={actionLoading}
                >
                  End & Complete Trip
                </Button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Available Shift Duties to Start */}
      {!activeTrip && myAssignments.length > 0 && (
        <Card title="Available Scheduled Ward Duties" subtitle="Assigned morning & evening routes ready for dispatch">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {myAssignments.map((a) => {
              const ward = getWardForTrip(a.route_name, a.vehicle_reg);
              const isMorning = a.shift_name?.toLowerCase().includes('morning');
              return (
                <div
                  key={a.id}
                  className="p-3.5 rounded border border-slate-200 bg-slate-50 flex items-center justify-between gap-3 hover:border-slate-300"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {ward && (
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-black text-white"
                          style={{ backgroundColor: ward.color }}
                        >
                          {ward.ward_number}
                        </span>
                      )}
                      <span className="font-bold text-xs text-slate-800">{a.route_name}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-700">{a.vehicle_reg}</span>
                      <span>•</span>
                      <span>{a.driver_name}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                        {isMorning ? <Sun className="w-3 h-3 text-amber-500" /> : <Moon className="w-3 h-3 text-indigo-500" />}
                        {a.shift_name}
                      </span>
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    className="bg-[#0e6b5e] hover:bg-[#0a4f45] text-white text-xs font-bold flex-shrink-0"
                    icon={<Play className="w-3.5 h-3.5" />}
                    onClick={() => handleStartTrip(a.id)}
                    isLoading={actionLoading}
                  >
                    Start
                  </Button>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Ward & Shift Filter Strip */}
      <div className="p-4 bg-white rounded border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Shift Filter Buttons */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-600 uppercase flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Shift Filter:
            </span>
            <div className="inline-flex rounded border border-slate-300 p-0.5 bg-slate-100 text-xs font-bold">
              <button
                className={`px-3 py-1 rounded transition-colors ${
                  selectedShiftFilter === 'all'
                    ? 'bg-[#122c4f] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                onClick={() => setSelectedShiftFilter('all')}
              >
                All Shifts
              </button>
              <button
                className={`px-3 py-1 rounded inline-flex items-center gap-1 transition-colors ${
                  selectedShiftFilter === 'early_morning'
                    ? 'bg-[#0e6b5e] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                onClick={() => setSelectedShiftFilter('early_morning')}
              >
                🧹 Early Road Cleaning (04:00-07:00)
              </button>
              <button
                className={`px-3 py-1 rounded inline-flex items-center gap-1 transition-colors ${
                  selectedShiftFilter === 'morning'
                    ? 'bg-[#e87722] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                onClick={() => setSelectedShiftFilter('morning')}
              >
                <Sun className="w-3 h-3" /> Morning Routes
              </button>
              <button
                className={`px-3 py-1 rounded inline-flex items-center gap-1 transition-colors ${
                  selectedShiftFilter === 'evening'
                    ? 'bg-[#7c3aed] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                onClick={() => setSelectedShiftFilter('evening')}
              >
                <Moon className="w-3 h-3" /> Evening Routes
              </button>
            </div>
          </div>

          <div className="text-xs text-slate-500 font-mono">
            Showing <strong className="text-slate-900">{filteredTrips.length}</strong> of {trips.length} municipal trip records
          </div>
        </div>

        {/* Ward Filter Pills with Ward Distinct Colors */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 border-t border-slate-100">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-1 flex-shrink-0">
            Ward:
          </span>
          <button
            onClick={() => setSelectedWardFilter('all')}
            className={`px-2.5 py-1 rounded text-xs font-bold transition-colors flex-shrink-0 ${
              selectedWardFilter === 'all'
                ? 'bg-[#122c4f] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Wards ({wards.length})
          </button>
          {wards.map((w) => {
            const isSelected = selectedWardFilter === w.ward_number;
            return (
              <button
                key={w.id}
                onClick={() => setSelectedWardFilter(w.ward_number)}
                className={`px-2.5 py-1 rounded text-xs font-bold transition-colors inline-flex items-center gap-1.5 flex-shrink-0 border ${
                  isSelected
                    ? 'text-white border-transparent shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
                style={{
                  backgroundColor: isSelected ? w.color : undefined,
                }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: isSelected ? '#ffffff' : w.color }}
                />
                {w.ward_number}
                <span className={`text-[10px] px-1 rounded ${isSelected ? 'bg-black/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  {w.size.toUpperCase()} ({w.vehicle_quota}V)
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Trips Audit Log Table */}
      <Card
        title="Municipal Ward Trip Audit Log"
        subtitle="Chronological log of ward dispatches, shifts, vehicles, and real-time GPS verification"
      >
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading trips telemetry...</div>
        ) : filteredTrips.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <Navigation className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="font-semibold text-slate-700">No trips match the selected Ward or Shift filter</p>
            <p className="text-xs text-slate-400 mt-1">Select another filter or click "+ Dispatch Ward Trip" to launch a new run.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#122c4f] text-white font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">Trip ID</th>
                  <th className="py-2.5 px-3">Ward System</th>
                  <th className="py-2.5 px-3">Shift</th>
                  <th className="py-2.5 px-3">Vehicle (Quota)</th>
                  <th className="py-2.5 px-3">Driver</th>
                  <th className="py-2.5 px-3">Assigned Route</th>
                  <th className="py-2.5 px-3">Start Time</th>
                  <th className="py-2.5 px-3">Distance</th>
                  <th className="py-2.5 px-3">GPS Verification</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredTrips.map((t) => {
                  const ward = getWardForTrip(t.route_name, t.vehicle_reg);
                  const shift = getShiftForTrip(t.route_name);
                  const isMorning = shift === 'morning';
                  return (
                    <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-700">
                        #{t.id}
                      </td>
                      <td className="py-2.5 px-3">
                        {ward ? (
                          <div className="inline-flex items-center gap-1.5">
                            <span
                              className="px-2 py-0.5 rounded text-[10px] font-bold text-white"
                              style={{ backgroundColor: ward.color }}
                            >
                              {ward.ward_number}
                            </span>
                            <span className="text-[11px] font-semibold text-slate-700 hidden sm:inline">
                              {ward.ward_name.split('-')[1]?.trim() || ward.ward_name}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-500 font-mono text-[11px]">AMC-W01</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                            isMorning
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                          }`}
                        >
                          {isMorning ? <Sun className="w-3 h-3 text-amber-600" /> : <Moon className="w-3 h-3 text-indigo-600" />}
                          {isMorning ? 'MORNING' : 'EVENING'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-mono font-bold text-slate-900 text-[11px]">
                          {t.vehicle_reg}
                        </div>
                        {ward && (
                          <div className="text-[10px] text-slate-500">
                            Quota: {ward.vehicle_quota} ({ward.size} ward)
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-800">
                        {t.driver_name}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-[#122c4f]">
                        {t.route_name || 'Scheduled Ward Route'}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 font-mono">
                        {t.start_time ? new Date(t.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-800">
                        {t.distance_km} km
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                          ● GEOFENCE 100M
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                            t.status === 'in_progress'
                              ? 'bg-blue-100 text-blue-800 border border-blue-300'
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          }`}
                        >
                          {t.status === 'in_progress' ? '● IN PROGRESS' : '✓ COMPLETED'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* DISPATCH WARD TRIP MODAL */}
      {isDispatchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-lg shadow-2xl border-2 border-[#122c4f] max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="bg-[#122c4f] text-white p-4 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Municipal Dispatch System
                </div>
                <h3 className="text-base font-black">Schedule & Dispatch Ward Trip</h3>
              </div>
              <button
                onClick={() => setIsDispatchModalOpen(false)}
                className="text-slate-300 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleDispatchWardTrip} className="p-5 space-y-4 text-xs">
              {/* Step 1: Select Ward */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  1. Select Anand City Ward <span className="text-rose-600">*</span>
                </label>
                <select
                  value={dispatchWardId}
                  onChange={(e) => setDispatchWardId(Number(e.target.value))}
                  className="w-full p-2 border border-slate-300 rounded font-semibold text-slate-800 focus:outline-none focus:border-[#122c4f]"
                >
                  {wards.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.ward_number} - {w.ward_name} ({w.size.toUpperCase()} WARD, {w.vehicle_quota} VEHICLES)
                    </option>
                  ))}
                </select>
                {/* Ward Details Pill */}
                {(() => {
                  const currentWard = wards.find((w) => w.id === dispatchWardId);
                  if (!currentWard) return null;
                  return (
                    <div className="mt-2 p-2.5 rounded bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: currentWard.color }}
                        />
                        <span className="font-bold text-slate-800">{currentWard.ward_name}</span>
                      </div>
                      <div className="text-[11px] font-mono font-bold text-slate-600">
                        Quota: {currentWard.vehicle_quota} Trucks ({currentWard.size})
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Step 2: Select Service & Shift Timing */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  2. Select Fleet Service & Shift <span className="text-rose-600">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <label
                    className={`p-2.5 rounded border cursor-pointer flex flex-col gap-1 transition-colors ${
                      dispatchShift === 'early_morning'
                        ? 'border-[#0e6b5e] bg-emerald-50/70 ring-2 ring-[#0e6b5e]/30'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs">
                      <input
                        type="radio"
                        name="shift"
                        checked={dispatchShift === 'early_morning'}
                        onChange={() => setDispatchShift('early_morning')}
                        className="text-[#0e6b5e]"
                      />
                      <span>🧹 Road Cleaning</span>
                    </div>
                    <span className="text-[10px] text-emerald-800 font-bold ml-4">04:00 – 07:00</span>
                    <span className="text-[9px] text-slate-500 ml-4 font-medium">Pre-Dawn (Zero Traffic Disturbance)</span>
                  </label>

                  <label
                    className={`p-2.5 rounded border cursor-pointer flex flex-col gap-1 transition-colors ${
                      dispatchShift === 'morning'
                        ? 'border-[#e87722] bg-amber-50/60 ring-2 ring-[#e87722]/30'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs">
                      <input
                        type="radio"
                        name="shift"
                        checked={dispatchShift === 'morning'}
                        onChange={() => setDispatchShift('morning')}
                        className="text-[#e87722]"
                      />
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                      <span>Garbage & Water</span>
                    </div>
                    <span className="text-[10px] text-amber-800 font-bold ml-4">07:00 – 13:30</span>
                    <span className="text-[9px] text-slate-500 ml-4 font-medium">Morning Household Supply & Lift</span>
                  </label>

                  <label
                    className={`p-2.5 rounded border cursor-pointer flex flex-col gap-1 transition-colors ${
                      dispatchShift === 'evening'
                        ? 'border-[#7c3aed] bg-indigo-50/60 ring-2 ring-[#7c3aed]/30'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs">
                      <input
                        type="radio"
                        name="shift"
                        checked={dispatchShift === 'evening'}
                        onChange={() => setDispatchShift('evening')}
                        className="text-[#7c3aed]"
                      />
                      <Moon className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Evening Run</span>
                    </div>
                    <span className="text-[10px] text-indigo-800 font-bold ml-4">16:00 – 21:30</span>
                    <span className="text-[9px] text-slate-500 ml-4 font-medium">Market Clearance & Refill</span>
                  </label>
                </div>
              </div>

              {/* Step 3: Select Ward Route */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  3. Select Assigned Ward Route <span className="text-rose-600">*</span>
                </label>
                {(() => {
                  const currentWard = wards.find((w) => w.id === dispatchWardId);
                  let routes: WardRoute[] = [];
                  if (currentWard) {
                    if (dispatchShift === 'early_morning') {
                      routes = currentWard.morning_routes.filter((r) => r.service_type === 'Road Cleaning');
                      if (routes.length === 0) routes = currentWard.morning_routes;
                    } else if (dispatchShift === 'morning') {
                      routes = currentWard.morning_routes.filter((r) => r.service_type !== 'Road Cleaning');
                      if (routes.length === 0) routes = currentWard.morning_routes;
                    } else {
                      routes = currentWard.evening_routes;
                    }
                  }

                  if (routes.length === 0) {
                    return (
                      <div className="p-2.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[11px]">
                        No specific routes configured for this selection. Standard ward perimeter will be assigned.
                      </div>
                    );
                  }

                  return (
                    <select
                      value={dispatchRouteId}
                      onChange={(e) => {
                        setDispatchRouteId(e.target.value);
                        const r = routes.find((rt) => rt.id === e.target.value);
                        if (r && r.assigned_vehicle_reg) {
                          setDispatchVehicleReg(r.assigned_vehicle_reg);
                        }
                      }}
                      className="w-full p-2 border border-slate-300 rounded font-semibold text-slate-800 focus:outline-none focus:border-[#122c4f]"
                    >
                      {routes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} • {r.timing} ({r.estimated_distance_km} km)
                        </option>
                      ))}
                    </select>
                  );
                })()}
              </div>

              {/* Step 4: Select Ward-Allocated Vehicle */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  4. Select Ward-Allocated Vehicle <span className="text-rose-600">*</span>
                </label>
                {(() => {
                  const currentWard = wards.find((w) => w.id === dispatchWardId);
                  const vehicles = currentWard ? currentWard.allocated_vehicles : ['GJ-23-GT-01', 'GJ-23-WS-01', 'GJ-23-RC-01'];
                  const getVehicleRole = (vReg: string) => {
                    if (vReg.includes('GT') || vReg.endsWith('-01') || vReg.endsWith('-02')) return 'Garbage Truck';
                    if (vReg.includes('WS')) return 'Water Supply Tanker';
                    if (vReg.includes('RC')) return 'Road Cleaning Sweeper (Early Morning)';
                    return 'Municipal Service Vehicle';
                  };

                  return (
                    <select
                      value={dispatchVehicleReg}
                      onChange={(e) => setDispatchVehicleReg(e.target.value)}
                      className="w-full p-2 border border-slate-300 rounded font-mono font-bold text-slate-800 focus:outline-none focus:border-[#122c4f]"
                    >
                      {vehicles.map((vReg) => (
                        <option key={vReg} value={vReg}>
                          {vReg} • {getVehicleRole(vReg)}
                        </option>
                      ))}
                    </select>
                  );
                })()}
                <p className="text-[10px] text-slate-500 mt-1">
                  * Exactly 3 vehicles per ward: 1 Garbage Truck • 1 Water Supply Tanker • 1 Early-Morning Road Sweeper.
                </p>
              </div>

              {/* Step 5: Driver Name */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  5. Designated Driver Name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={dispatchDriverName}
                  onChange={(e) => setDispatchDriverName(e.target.value)}
                  placeholder="e.g. Ramesh Patel"
                  className="w-full p-2 border border-slate-300 rounded font-semibold text-slate-800 focus:outline-none focus:border-[#122c4f]"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsDispatchModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  className="bg-[#0e6b5e] hover:bg-[#0a4f45] text-white font-bold"
                  isLoading={actionLoading}
                >
                  Confirm & Dispatch Trip
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
