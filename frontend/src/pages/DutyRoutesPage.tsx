import React, { useState, useEffect } from 'react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Route as RouteIcon, Calendar, Plus, Clock, Truck, UserCheck, AlertCircle } from 'lucide-react';
import { fleetService, Route, DutyAssignment, Vehicle, DriverProfile } from '../services/fleetService';
import { useAuth } from '../context/AuthContext';

export const DutyRoutesPage: React.FC = () => {
  const { user } = useAuth();
  const [routes, setRoutes] = useState<Route[]>([]);
  const [assignments, setAssignments] = useState<DutyAssignment[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<DriverProfile[]>([]);
  const [activeTab, setActiveTab] = useState<'assignments' | 'routes'>('assignments');
  const [loading, setLoading] = useState<boolean>(true);

  // New Duty Assignment Modal
  const [showDutyModal, setShowDutyModal] = useState<boolean>(false);
  const [selRouteId, setSelRouteId] = useState<string>('');
  const [selVehicleId, setSelVehicleId] = useState<string>('');
  const [selDriverId, setSelDriverId] = useState<string>('');
  const [dutyDate, setDutyDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [shiftName, setShiftName] = useState<string>('Morning Shift');
  const [startTime, setStartTime] = useState<string>('07:00');
  const [endTime, setEndTime] = useState<string>('14:30');
  const [notes, setNotes] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  const loadAll = async () => {
    try {
      setLoading(true);
      const [rData, aData, vData, dData] = await Promise.all([
        fleetService.getRoutes(),
        fleetService.getAssignments(),
        fleetService.getVehicles(),
        fleetService.getDrivers(),
      ]);
      setRoutes(rData);
      setAssignments(aData);
      setVehicles(vData);
      setDrivers(dData);
    } catch (err) {
      console.error('Failed to load duty routes data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleOpenDutyModal = () => {
    setSelRouteId(routes[0] ? String(routes[0].id) : '');
    setSelVehicleId(vehicles[0] ? String(vehicles[0].id) : '');
    setSelDriverId(drivers[0] ? String(drivers[0].user_id) : '');
    setDutyDate(new Date().toISOString().split('T')[0]);
    setShiftName('Morning Shift');
    setStartTime('07:00');
    setEndTime('14:30');
    setNotes('');
    setFormError('');
    setShowDutyModal(true);
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!selRouteId || !selVehicleId || !selDriverId) {
      setFormError('Route, Vehicle, and Driver must be selected.');
      return;
    }

    try {
      setSubmitting(true);
      await fleetService.createAssignment({
        route_id: Number(selRouteId),
        vehicle_id: Number(selVehicleId),
        driver_id: Number(selDriverId),
        duty_date: dutyDate,
        shift_name: shiftName,
        planned_start_time: startTime + ':00',
        planned_end_time: endTime + ':00',
        status: 'scheduled',
        notes: notes.trim(),
      });
      setShowDutyModal(false);
      loadAll();
    } catch (err: any) {
      setFormError(err.response?.data?.detail || 'Assignment conflict or error.');
    } finally {
      setSubmitting(false);
    }
  };

  const canManage = user?.role === 'admin' || user?.role === 'officer';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Duty & Route Rostering
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Dispatch scheduling, vehicle-driver pairings, shift conflicts check, and route corridor definitions.
          </p>
        </div>

        {canManage && (
          <Button variant="primary" size="sm" icon={<Plus className="w-4 h-4" />} onClick={handleOpenDutyModal}>
            Schedule Shift Duty
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-4">
        <button
          onClick={() => setActiveTab('assignments')}
          className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'assignments'
              ? 'border-brand-600 text-brand-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4" /> Duty Assignments ({assignments.length})
        </button>
        <button
          onClick={() => setActiveTab('routes')}
          className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'routes'
              ? 'border-brand-600 text-brand-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <RouteIcon className="w-4 h-4" /> Configured Routes ({routes.length})
        </button>
      </div>

      {activeTab === 'assignments' ? (
        <Card title="Operational Shift Roster" subtitle="Scheduled and active municipal assignments">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">Loading assignments...</div>
          ) : assignments.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <Calendar className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="font-semibold text-slate-700">No duty assignments scheduled</p>
              <p className="text-xs text-slate-400 mt-1">Click 'Schedule Shift Duty' to dispatch a crew.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 font-semibold text-xs uppercase tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="py-3 px-4">Date & Shift</th>
                    <th className="py-3 px-4">Route</th>
                    <th className="py-3 px-4">Vehicle</th>
                    <th className="py-3 px-4">Driver</th>
                    <th className="py-3 px-4">Planned Time</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assignments.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/60">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{a.duty_date}</div>
                        <div className="text-xs text-slate-400">{a.shift_name}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-brand-700">{a.route_name || 'Assigned Route'}</div>
                      </td>
                      <td className="py-3 px-4 text-xs font-mono font-bold text-slate-800">
                        <div className="flex items-center gap-1.5">
                          <Truck className="w-3.5 h-3.5 text-slate-400" />
                          {a.vehicle_reg}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs font-medium text-slate-800">
                        <div className="flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                          {a.driver_name}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {a.planned_start_time.slice(0, 5)} - {a.planned_end_time.slice(0, 5)}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            a.status === 'in_progress'
                              ? 'bg-blue-100 text-blue-700'
                              : a.status === 'completed'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {a.status === 'in_progress' ? 'In Progress' : a.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      ) : (
        <Card title="Municipal Route Master" subtitle="Defined collection routes with corridor buffers">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {routes.map((r) => (
              <div key={r.id} className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-brand-300">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-md border border-brand-100">
                    {r.route_code}
                  </span>
                  <span className="text-xs text-slate-500 font-semibold">
                    {r.checkpoints_count} Checkpoints
                  </span>
                </div>
                <h4 className="font-bold text-slate-900 text-base mt-2">{r.route_name}</h4>
                <p className="text-xs text-slate-500 mt-1">{r.description || 'Regular solid waste pickup'}</p>
                <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100 text-center">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Distance</span>
                    <span className="text-xs font-bold text-slate-800">{r.estimated_distance_km} km</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">Duration</span>
                    <span className="text-xs font-bold text-slate-800">{r.estimated_duration_min} min</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">Corridor</span>
                    <span className="text-xs font-bold text-slate-800">±{r.corridor_buffer_meters}m</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Schedule Duty Modal */}
      {showDutyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h3 className="text-lg font-bold text-slate-900 mb-1">Schedule Shift Duty</h3>
            <p className="text-xs text-slate-500 mb-4">
              Dispatch a municipal crew for Anand city collection.
            </p>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateAssignment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Route *
                </label>
                <select
                  value={selRouteId}
                  onChange={(e) => setSelRouteId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                  required
                >
                  {routes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.route_code} - {r.route_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Assign Vehicle *
                  </label>
                  <select
                    value={selVehicleId}
                    onChange={(e) => setSelVehicleId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white font-mono"
                    required
                  >
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.registration_number} ({v.vehicle_type})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Assign Driver *
                  </label>
                  <select
                    value={selDriverId}
                    onChange={(e) => setSelDriverId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                    required
                  >
                    {drivers.map((d) => (
                      <option key={d.id} value={d.user_id}>
                        {d.full_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Duty Date *
                  </label>
                  <input
                    type="date"
                    value={dutyDate}
                    onChange={(e) => setDutyDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Shift *
                  </label>
                  <select
                    value={shiftName}
                    onChange={(e) => setShiftName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    <option value="Morning Shift">Morning (06:30 - 14:00)</option>
                    <option value="Afternoon Shift">Afternoon (14:00 - 21:30)</option>
                    <option value="Night Shift">Night (22:00 - 05:00)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    End Time
                  </label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Dispatch Notes
                </label>
                <input
                  type="text"
                  placeholder="e.g. Focus on commercial market bins"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button variant="outline" size="sm" type="button" onClick={() => setShowDutyModal(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" isLoading={submitting}>
                  Confirm Roster
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
