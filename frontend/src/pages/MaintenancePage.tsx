import React, { useState, useEffect, useMemo } from 'react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Wrench, Plus, Search, Edit2, AlertCircle, X } from 'lucide-react';
import { operationsService, MaintenanceRecord } from '../services/operationsService';
import { fleetService, Vehicle } from '../services/fleetService';

export const MaintenancePage: React.FC = () => {

  const [maintenanceRecords, setMaintenanceRecords] = useState<MaintenanceRecord[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Search by number plate & filters
  const [searchPlate, setSearchPlate] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Create Maintenance Modal
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [createVehicleId, setCreateVehicleId] = useState<string>('');
  const [createServiceType, setCreateServiceType] = useState<string>('Routine 10,000 KM Engine Service');
  const [createServiceDate, setCreateServiceDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [createCost, setCreateCost] = useState<string>('4500');
  const [createServiceCenter, setCreateServiceCenter] = useState<string>('AMC Central Workshop, Chikhodra');
  const [createStatus, setCreateStatus] = useState<string>('completed');
  const [createNotes, setCreateNotes] = useState<string>('');
  const [createError, setCreateError] = useState<string>('');
  const [createSubmitting, setCreateSubmitting] = useState<boolean>(false);

  // Edit Maintenance Modal
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [editRecordId, setEditRecordId] = useState<number | null>(null);
  const [editVehicleId, setEditVehicleId] = useState<string>('');
  const [editVehicleReg, setEditVehicleReg] = useState<string>('');
  const [editServiceType, setEditServiceType] = useState<string>('');
  const [editServiceDate, setEditServiceDate] = useState<string>('');
  const [editCost, setEditCost] = useState<string>('');
  const [editServiceCenter, setEditServiceCenter] = useState<string>('');
  const [editStatus, setEditStatus] = useState<string>('completed');
  const [editNotes, setEditNotes] = useState<string>('');
  const [editError, setEditError] = useState<string>('');
  const [editSubmitting, setEditSubmitting] = useState<boolean>(false);

  const loadAllData = async () => {
    try {
      setLoading(true);
      const [mList, vList] = await Promise.all([
        operationsService.getMaintenanceRecords(),
        fleetService.getVehicles(),
      ]);
      setMaintenanceRecords(mList);
      setVehicles(vList);
      if (vList.length > 0 && !createVehicleId) {
        setCreateVehicleId(String(vList[0].id));
      }
    } catch (err: any) {
      console.error('Failed to load maintenance data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Filter records by number plate and status
  const filteredRecords = useMemo(() => {
    return maintenanceRecords.filter((m) => {
      const reg = (m.vehicle_reg || '').toLowerCase();
      const matchesPlate = !searchPlate.trim() || reg.includes(searchPlate.trim().toLowerCase());
      const matchesStatus = filterStatus === 'all' || m.status === filterStatus;
      return matchesPlate && matchesStatus;
    });
  }, [maintenanceRecords, searchPlate, filterStatus]);

  // Handle Create Maintenance
  const handleCreateMaintenance = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');
    try {
      setCreateSubmitting(true);
      await operationsService.createMaintenanceRecord({
        vehicle_id: Number(createVehicleId),
        service_type: createServiceType,
        service_date: createServiceDate,
        cost_inr: parseFloat(createCost) || 0,
        service_center: createServiceCenter,
        status: createStatus as any,
        notes: createNotes.trim() || undefined,
      });
      setShowCreateModal(false);
      setCreateNotes('');
      loadAllData();
    } catch (err: any) {
      setCreateError(err.message || 'Failed to save maintenance record.');
    } finally {
      setCreateSubmitting(false);
    }
  };

  // Open Edit Modal
  const handleOpenEditModal = (rec: MaintenanceRecord) => {
    setEditRecordId(rec.id);
    setEditVehicleId(String(rec.vehicle_id));
    setEditVehicleReg(rec.vehicle_reg || `Vehicle #${rec.vehicle_id}`);
    setEditServiceType(rec.service_type);
    setEditServiceDate(rec.service_date);
    setEditCost(String(rec.cost_inr || 0));
    setEditServiceCenter(rec.service_center || 'AMC Central Workshop, Chikhodra');
    setEditStatus(rec.status || 'completed');
    setEditNotes(rec.notes || '');
    setEditError('');
    setShowEditModal(true);
  };

  // Handle Update Maintenance
  const handleUpdateMaintenance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editRecordId) return;
    setEditError('');
    try {
      setEditSubmitting(true);
      await operationsService.updateMaintenanceRecord(editRecordId, {
        vehicle_id: Number(editVehicleId),
        service_type: editServiceType,
        service_date: editServiceDate,
        cost_inr: parseFloat(editCost) || 0,
        service_center: editServiceCenter,
        status: editStatus as any,
        notes: editNotes.trim() || undefined,
      });
      setShowEditModal(false);
      loadAllData();
    } catch (err: any) {
      setEditError(err.message || 'Failed to update maintenance record.');
    } finally {
      setEditSubmitting(false);
    }
  };

  // Summary Metrics
  const totalExpenditure = maintenanceRecords.reduce((acc, curr) => acc + (curr.cost_inr || 0), 0);
  const completedCount = maintenanceRecords.filter((m) => m.status === 'completed').length;
  const inProgressCount = maintenanceRecords.filter((m) => m.status === 'in_progress' || m.status === 'scheduled').length;

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Municipal Vehicle Maintenance & Workshop
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Centralized depot servicing, periodic inspections, and repair records across Anand City fleet.
          </p>
        </div>

        <div>
          <Button
            variant="primary"
            size="sm"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => {
              setCreateError('');
              setShowCreateModal(true);
            }}
          >
            Log Maintenance
          </Button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Total Services</span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{maintenanceRecords.length} Records</span>
        </div>
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Completed Jobs</span>
          <span className="text-2xl font-black text-emerald-600 mt-1 block">{completedCount} Completed</span>
        </div>
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">In-Progress / Scheduled</span>
          <span className={`text-2xl font-black mt-1 block ${inProgressCount > 0 ? 'text-amber-600' : 'text-slate-700'}`}>
            {inProgressCount} Active
          </span>
        </div>
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Maintenance Expenditure</span>
          <span className="text-2xl font-black text-brand-700 mt-1 block">₹{totalExpenditure.toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Unified Maintenance Console Card */}
      <Card
        title="Vehicle Maintenance Log"
        subtitle="Workshop repairs, routine inspections, and scheduled servicing"
      >
        {/* Search Option by Number Plate & Status Filter */}
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50/50">
          {/* Search by Number Plate */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by number plate (e.g. GJ-23-GA-1124)..."
              value={searchPlate}
              onChange={(e) => setSearchPlate(e.target.value)}
              className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-brand-500 font-mono"
            />
            {searchPlate && (
              <button
                onClick={() => setSearchPlate('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Status:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg font-medium text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-brand-500"
            >
              <option value="all">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="in_progress">In Progress</option>
              <option value="scheduled">Scheduled</option>
            </select>
          </div>
        </div>

        {/* Results Counter if filtering */}
        {(searchPlate || filterStatus !== 'all') && (
          <div className="px-4 py-2 bg-blue-50/60 border-b border-blue-100 text-[11px] text-blue-900 flex items-center justify-between">
            <span>
              Showing <strong>{filteredRecords.length}</strong> of <strong>{maintenanceRecords.length}</strong> maintenance records
              {searchPlate && <> matching number plate <code className="font-bold font-mono">"{searchPlate}"</code></>}
            </span>
            <button
              onClick={() => {
                setSearchPlate('');
                setFilterStatus('all');
              }}
              className="text-xs font-bold text-blue-700 hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Table of Maintenance Records */}
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading maintenance records...</div>
        ) : filteredRecords.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <Wrench className="w-12 h-12 mx-auto text-slate-300 mb-2" />
            <p className="font-semibold text-slate-700">No maintenance records found</p>
            {searchPlate && (
              <p className="text-xs text-slate-400 mt-1">No vehicle found with number plate "{searchPlate}"</p>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 font-bold text-xs uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Date & Vehicle</th>
                  <th className="py-3.5 px-4">Service Type</th>
                  <th className="py-3.5 px-4">Workshop / Center</th>
                  <th className="py-3.5 px-4">Cost (₹ INR)</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70 transition-colors">
                    {/* Date & Vehicle Number Plate */}
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-xs sm:text-sm text-[#122c4f] tracking-wide">
                        {m.vehicle_reg || `Vehicle #${m.vehicle_id}`}
                      </div>
                      <div className="text-xs text-slate-500 font-medium">{m.service_date}</div>
                    </td>

                    {/* Service Type */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-xs sm:text-sm text-slate-800">
                        {m.service_type}
                      </div>
                      {m.notes && (
                        <div className="text-[11px] text-slate-500 mt-0.5 max-w-xs truncate" title={m.notes}>
                          {m.notes}
                        </div>
                      )}
                    </td>

                    {/* Workshop Center */}
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {m.service_center || 'AMC Central Workshop'}
                    </td>

                    {/* Cost in INR */}
                    <td className="py-3.5 px-4 font-bold text-xs sm:text-sm text-slate-900 font-mono">
                      ₹{(m.cost_inr || 0).toLocaleString('en-IN')}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                          m.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : m.status === 'in_progress'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-slate-100 text-slate-800 border border-slate-200'
                        }`}
                      >
                        {m.status || 'COMPLETED'}
                      </span>
                    </td>

                    {/* Action: Edit Option after status */}
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleOpenEditModal(m)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 hover:text-[#122c4f] text-xs font-bold border border-slate-300 shadow-2xs transition-all cursor-pointer"
                        title="Edit Maintenance Record"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-blue-600" />
                        <span>Edit</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal: Log Maintenance (Odometer completely removed) */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">Log Maintenance Record</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-1 mb-4">Record routine servicing, inspections, or emergency repairs.</p>

            {createError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {createError}
              </div>
            )}

            <form onSubmit={handleCreateMaintenance} className="space-y-4">
              {/* Select Vehicle by Number Plate */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Select Vehicle (Number Plate) *</label>
                <select
                  value={createVehicleId}
                  onChange={(e) => setCreateVehicleId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white font-mono"
                  required
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.registration_number} — {v.vehicle_type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Service Type */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Service Type / Work Performed *</label>
                <input
                  type="text"
                  value={createServiceType}
                  onChange={(e) => setCreateServiceType(e.target.value)}
                  placeholder="e.g. Engine Servicing, Brake Overhaul, Emergency Repair"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  required
                />
              </div>

              {/* Date & Cost (Odometer removed) */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Service Date *</label>
                  <input
                    type="date"
                    value={createServiceDate}
                    onChange={(e) => setCreateServiceDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Cost (₹ INR) *</label>
                  <input
                    type="number"
                    value={createCost}
                    onChange={(e) => setCreateCost(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-mono"
                    min="0"
                    required
                  />
                </div>
              </div>

              {/* Workshop Center & Status */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Workshop / Service Center</label>
                  <input
                    type="text"
                    value={createServiceCenter}
                    onChange={(e) => setCreateServiceCenter(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={createStatus}
                    onChange={(e) => setCreateStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white font-medium"
                  >
                    <option value="completed">Completed</option>
                    <option value="in_progress">In Progress</option>
                    <option value="scheduled">Scheduled</option>
                  </select>
                </div>
              </div>

              {/* Optional Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Work Description & Notes</label>
                <textarea
                  rows={2}
                  value={createNotes}
                  onChange={(e) => setCreateNotes(e.target.value)}
                  placeholder="Details of parts replaced, mechanic notes, or inspection observations..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button variant="outline" size="sm" type="button" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" isLoading={createSubmitting}>
                  Save Maintenance
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Maintenance Record (Admin Option after status, Odometer removed) */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-blue-50 text-blue-700">
                  <Edit2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Edit Maintenance Record</h3>
                  <span className="text-xs font-mono font-bold text-brand-700">{editVehicleReg}</span>
                </div>
              </div>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editError && (
              <div className="my-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {editError}
              </div>
            )}

            <form onSubmit={handleUpdateMaintenance} className="space-y-4 mt-4">
              {/* Vehicle Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Vehicle (Number Plate) *</label>
                <select
                  value={editVehicleId}
                  onChange={(e) => setEditVehicleId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white font-mono"
                  required
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.registration_number} — {v.vehicle_type}
                    </option>
                  ))}
                </select>
              </div>

              {/* Service Type */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Service Type *</label>
                <input
                  type="text"
                  value={editServiceType}
                  onChange={(e) => setEditServiceType(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  required
                />
              </div>

              {/* Date & Cost */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Service Date *</label>
                  <input
                    type="date"
                    value={editServiceDate}
                    onChange={(e) => setEditServiceDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Cost (₹ INR) *</label>
                  <input
                    type="number"
                    value={editCost}
                    onChange={(e) => setEditCost(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-mono"
                    min="0"
                    required
                  />
                </div>
              </div>

              {/* Workshop Center & Status */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Workshop / Service Center</label>
                  <input
                    type="text"
                    value={editServiceCenter}
                    onChange={(e) => setEditServiceCenter(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status *</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white font-medium"
                    required
                  >
                    <option value="completed">Completed</option>
                    <option value="in_progress">In Progress</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Work Description & Notes</label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Details of repair, replaced parts, or workshop remarks..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button variant="outline" size="sm" type="button" onClick={() => setShowEditModal(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" isLoading={editSubmitting}>
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
