import React, { useState, useEffect } from 'react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Truck, Plus, Search, Filter, AlertCircle, Edit2, Trash2, Fuel } from 'lucide-react';
import { fleetService, Vehicle, Ward } from '../services/fleetService';
import { useAuth } from '../context/AuthContext';

export const VehiclesPage: React.FC = () => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [wards, setWards] = useState<Ward[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [wardFilter, setWardFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  // Modal State
  const [showModal, setShowModal] = useState<boolean>(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [regNo, setRegNo] = useState<string>('');
  const [vehType, setVehType] = useState<string>('Garbage Truck');
  const [makeModel, setMakeModel] = useState<string>('Tata Ace Garbage Truck');
  const [fuelType, setFuelType] = useState<string>('Diesel');
  const [capacity, setCapacity] = useState<string>('2.5 Ton');
  const [assignedWard, setAssignedWard] = useState<string>('');
  const [statusVal, setStatusVal] = useState<'available' | 'on_duty' | 'maintenance' | 'inactive'>('available');
  const [formError, setFormError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const wId = wardFilter === 'all' ? undefined : Number(wardFilter);
      const data = await fleetService.getVehicles(statusFilter, wId, search);
      setVehicles(data);
    } catch (err: any) {
      console.error('Failed to fetch vehicles:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchWards = async () => {
    try {
      const data = await fleetService.getWards();
      setWards(data);
    } catch (err) {
      console.error('Failed to fetch wards:', err);
    }
  };

  useEffect(() => {
    fetchWards();
  }, []);

  useEffect(() => {
    fetchVehicles();
  }, [statusFilter, wardFilter, search]);

  const handleOpenAdd = () => {
    setEditingVehicle(null);
    setRegNo('');
    setVehType('Garbage Truck');
    setMakeModel('Tata Ace Garbage Truck');
    setFuelType('Diesel');
    setCapacity('2.5 Ton');
    setAssignedWard(wards.length > 0 ? String(wards[0].id) : '');
    setStatusVal('available');
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEdit = (v: Vehicle) => {
    setEditingVehicle(v);
    setRegNo(v.registration_number);
    setVehType(v.vehicle_type);
    setMakeModel(v.make_model);
    setFuelType(v.fuel_type);
    setCapacity(v.capacity || '');
    setAssignedWard(v.assigned_ward_id ? String(v.assigned_ward_id) : '');
    setStatusVal(v.status);
    setFormError('');
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!regNo.trim() || !makeModel.trim()) {
      setFormError('Registration number and Make/Model are required.');
      return;
    }

    try {
      setSubmitting(true);
      const cleanReg = regNo.trim().toUpperCase().replace(/\s+/g, ' ');
      const payload: Partial<Vehicle> = {
        registration_number: cleanReg,
        vehicle_type: vehType,
        make_model: makeModel.trim(),
        fuel_type: fuelType,
        capacity,
        assigned_ward_id: assignedWard ? Number(assignedWard) : undefined,
        status: statusVal,
      };

      if (editingVehicle) {
        await fleetService.updateVehicle(editingVehicle.id, payload);
      } else {
        await fleetService.createVehicle(payload);
      }
      setShowModal(false);
      fetchVehicles();
    } catch (err: any) {
      const errMsg = err?.message || err?.response?.data?.detail || 'Failed to save vehicle.';
      setFormError(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number, reg: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete vehicle ${reg}?`)) {
      return;
    }
    try {
      await fleetService.deleteVehicle(id);
      fetchVehicles();
    } catch (err: any) {
      alert(err?.message || err?.response?.data?.detail || 'Failed to delete vehicle.');
    }
  };

  const canManage = user?.role === 'admin' || user?.role === 'officer';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Municipal Vehicle Fleet
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Anand Municipal Corporation vehicle registration, status tracking, and ward assignments.
          </p>
        </div>

        {canManage && (
          <Button variant="primary" size="sm" icon={<Plus className="w-4 h-4" />} onClick={handleOpenAdd}>
            Add Municipal Vehicle
          </Button>
        )}
      </div>

      {/* Filter Toolbar */}
      <Card>
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search registration, model..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              <Filter className="w-3.5 h-3.5" /> Filter:
            </div>

            {/* 3 Municipal Fleet Types Filter */}
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setTypeFilter('all')}
                className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                  typeFilter === 'all' ? 'bg-[#122c4f] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All 3 Classes
              </button>
              <button
                type="button"
                onClick={() => setTypeFilter('garbage')}
                className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                  typeFilter === 'garbage' ? 'bg-emerald-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🗑️ Garbage
              </button>
              <button
                type="button"
                onClick={() => setTypeFilter('water')}
                className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                  typeFilter === 'water' ? 'bg-blue-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                💧 Water
              </button>
              <button
                type="button"
                onClick={() => setTypeFilter('cleaning')}
                className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                  typeFilter === 'cleaning' ? 'bg-amber-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🧹 Road Cleaning
              </button>
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="all">All Statuses</option>
              <option value="available">Available</option>
              <option value="on_duty">On Duty</option>
              <option value="maintenance">Maintenance</option>
              <option value="inactive">Inactive</option>
            </select>

            <select
              value={wardFilter}
              onChange={(e) => setWardFilter(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="all">All Wards</option>
              {wards.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.ward_number} - {w.ward_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Traffic Advisory Note */}
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-amber-800 bg-amber-50/70 p-2 rounded-lg border border-amber-200">
          <span className="font-bold flex items-center gap-1.5">
            <span>⏰</span> Road Cleaning Schedule Enforcement:
          </span>
          <span>Mechanical Sweepers operate strictly between <strong>04:00 AM – 07:00 AM</strong> to prevent commuter traffic disruption.</span>
        </div>
      </Card>

      {/* Vehicles Table */}
      <Card>
        {loading ? (
          <div className="p-8 text-center text-slate-500 text-sm">Loading AMC fleet...</div>
        ) : (() => {
          const displayedVehicles = vehicles.filter((v) => {
            if (typeFilter === 'all') return true;
            const reg = (v.registration_number || '').toUpperCase();
            const t = (v.vehicle_type || '').toLowerCase();
            if (typeFilter === 'garbage') {
              return reg.includes('-GT-') || t.includes('garbage') || t.includes('tipper') || t.includes('waste');
            }
            if (typeFilter === 'water') {
              return reg.includes('-WS-') || t.includes('water') || t.includes('tanker');
            }
            if (typeFilter === 'cleaning') {
              return reg.includes('-RC-') || t.includes('clean') || t.includes('sweep');
            }
            return true;
          });

          return displayedVehicles.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <Truck className="w-12 h-12 mx-auto text-slate-300 mb-3" />
              <p className="font-semibold text-slate-700">No vehicles found</p>
              <p className="text-xs text-slate-400 mt-1">Try resetting filters or click 'Add Municipal Vehicle'.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500 font-semibold text-xs uppercase tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="py-3.5 px-4">Registration</th>
                    <th className="py-3.5 px-4">Type & Model</th>
                    <th className="py-3.5 px-4">Fuel & Cap</th>
                    <th className="py-3.5 px-4">Assigned Ward</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Active Driver</th>
                    {canManage && <th className="py-3.5 px-4 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {displayedVehicles.map((v) => {
                    const reg = (v.registration_number || '').toUpperCase();
                    const t = (v.vehicle_type || '').toLowerCase();
                    const isRoadCleaning = reg.includes('-RC-') || t.includes('clean') || t.includes('sweep');
                    const isWaterSupply = reg.includes('-WS-') || t.includes('water') || t.includes('tanker');
                    const iconEmoji = isRoadCleaning ? '🧹' : isWaterSupply ? '💧' : '🗑️';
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
                      <tr key={v.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900 tracking-wide font-mono text-xs bg-slate-100 px-2.5 py-1 rounded-md inline-block border border-slate-200">
                            {v.registration_number}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-slate-800 flex items-center gap-1.5">
                            <span>{iconEmoji}</span>
                            <span>{displayType}</span>
                          </div>
                          <div className="text-xs text-slate-400">{cleanMakeModel || v.make_model}</div>
                          {isRoadCleaning && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-300 px-1.5 py-0.5 rounded mt-1">
                              ⏰ 04:00 - 07:00 AM (Pre-Traffic)
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600">
                          <div className="flex items-center gap-1">
                            <Fuel className="w-3 h-3 text-slate-400" /> {v.fuel_type}
                          </div>
                          <div className="text-slate-400">{v.capacity || 'N/A'}</div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-700">
                          {v.ward_name ? (
                            <span className="font-medium text-brand-700">{v.ward_name}</span>
                          ) : (
                            <span className="text-slate-400 italic">Unassigned</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              v.status === 'available'
                                ? 'bg-emerald-100 text-emerald-700'
                                : v.status === 'on_duty'
                                ? 'bg-blue-100 text-blue-700'
                                : v.status === 'maintenance'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {v.status === 'on_duty' ? 'On Duty' : v.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600">
                          {v.active_driver_name ? (
                            <span className="font-semibold text-slate-800">{v.active_driver_name}</span>
                          ) : (
                            <span className="text-slate-400">None</span>
                          )}
                        </td>
                        {canManage && (
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleOpenEdit(v)}
                                className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                                title="Edit Vehicle"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              {user?.role === 'admin' && (
                                <button
                                  onClick={() => handleDelete(v.id, v.registration_number)}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                  title="Delete Vehicle"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        })()}
      </Card>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              {editingVehicle ? 'Edit Municipal Vehicle' : 'Register Municipal Vehicle'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter vehicle identification and operational specs for AMC tracking.
            </p>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Registration Number *
                </label>
                <input
                  type="text"
                  placeholder="e.g. GJ-23-GA-1025"
                  value={regNo}
                  onChange={(e) => setRegNo(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-mono uppercase focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Vehicle Type *
                  </label>
                  <select
                    value={vehType}
                    onChange={(e) => setVehType(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    <option value="Garbage Truck">🗑️ Garbage Truck (Solid Waste)</option>
                    <option value="Water Supply">💧 Water Supply (Municipal Tanker)</option>
                    <option value="Road Cleaning">🧹 Road Cleaning (Sweeper • 04:00-07:00 AM)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Fuel Type *
                  </label>
                  <select
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    <option value="Diesel">Diesel</option>
                    <option value="CNG">CNG</option>
                    <option value="Electric">Electric</option>
                    <option value="Petrol">Petrol</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Make & Model *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Tata Ace Gold BS6"
                  value={makeModel}
                  onChange={(e) => setMakeModel(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500/20"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Capacity
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 2.5 Ton"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Assigned Ward
                  </label>
                  <select
                    value={assignedWard}
                    onChange={(e) => setAssignedWard(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    <option value="">Unassigned</option>
                    {wards.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.ward_number} - {w.ward_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Operational Status
                </label>
                <select
                  value={statusVal}
                  onChange={(e) => setStatusVal(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                >
                  <option value="available">Available</option>
                  <option value="on_duty">On Duty</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button variant="outline" size="sm" type="button" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" isLoading={submitting}>
                  {editingVehicle ? 'Update Vehicle' : 'Register Vehicle'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
