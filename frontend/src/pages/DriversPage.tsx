import React, { useState, useEffect } from 'react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { UserCheck, Plus, Search, Filter, AlertCircle, Edit2, Trash2, ShieldCheck, Truck } from 'lucide-react';
import { fleetService, DriverProfile, Vehicle } from '../services/fleetService';
import { User } from '../types/auth';
import { useAuth } from '../context/AuthContext';

export const DriversPage: React.FC = () => {
  const { user } = useAuth();
  const [drivers, setDrivers] = useState<DriverProfile[]>([]);
  const [candidateUsers, setCandidateUsers] = useState<User[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState<string>('');

  // Modal State
  const [showModal, setShowModal] = useState<boolean>(false);
  const [editingDriver, setEditingDriver] = useState<DriverProfile | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [licenseNumber, setLicenseNumber] = useState<string>('');
  const [licenseType, setLicenseType] = useState<string>('HMV / Commercial Heavy');
  const [licenseExpiry, setLicenseExpiry] = useState<string>('2028-12-31');
  const [assignedVehicleId, setAssignedVehicleId] = useState<string>('');
  const [availability, setAvailability] = useState<'available' | 'on_duty' | 'off_duty'>('available');
  const [formError, setFormError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  const fetchDrivers = async () => {
    try {
      setLoading(true);
      const data = await fleetService.getDrivers(statusFilter);
      setDrivers(data);
    } catch (err) {
      console.error('Failed to fetch drivers:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAuxData = async () => {
    try {
      const [uData, vData] = await Promise.all([
        fleetService.getDriverCandidates(),
        fleetService.getVehicles(),
      ]);
      setCandidateUsers(uData as any);
      setVehicles(vData);
    } catch (err) {
      console.error('Aux data error:', err);
    }
  };

  useEffect(() => {
    fetchDrivers();
    fetchAuxData();
  }, [statusFilter]);

  const handleOpenAdd = () => {
    setEditingDriver(null);
    setSelectedUserId(candidateUsers.length > 0 ? String(candidateUsers[0].id) : '');
    setLicenseNumber('');
    setLicenseType('HMV / Commercial Heavy');
    setLicenseExpiry('2028-12-31');
    setAssignedVehicleId('');
    setAvailability('available');
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEdit = (d: DriverProfile) => {
    setEditingDriver(d);
    setSelectedUserId(String(d.user_id));
    setLicenseNumber(d.license_number);
    setLicenseType(d.license_type);
    setLicenseExpiry(d.license_expiry);
    setAssignedVehicleId(d.assigned_vehicle_id ? String(d.assigned_vehicle_id) : '');
    setAvailability(d.availability_status);
    setFormError('');
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!licenseNumber.trim() || !licenseExpiry) {
      setFormError('License number and expiry date are required.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        license_number: licenseNumber.trim().toUpperCase(),
        license_type: licenseType,
        license_expiry: licenseExpiry,
        availability_status: availability,
        assigned_vehicle_id: assignedVehicleId ? Number(assignedVehicleId) : null,
      };

      if (editingDriver) {
        await fleetService.updateDriver(editingDriver.id, payload);
      } else {
        if (!selectedUserId) {
          setFormError('Please select a driver user account.');
          return;
        }
        await fleetService.createDriver({
          ...payload,
          user_id: Number(selectedUserId),
        });
      }
      setShowModal(false);
      fetchDrivers();
      fetchAuxData();
    } catch (err: any) {
      const errMsg = err?.message || err?.response?.data?.detail || 'Failed to save driver profile.';
      setFormError(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Are you sure you want to remove driver record for ${name}?`)) {
      return;
    }
    try {
      await fleetService.deleteDriver(id);
      fetchDrivers();
      fetchAuxData();
    } catch (err: any) {
      alert(err?.message || err?.response?.data?.detail || 'Failed to delete driver.');
    }
  };

  const canManage = user?.role === 'admin' || user?.role === 'officer';
  const filteredDrivers = drivers.filter((d) => {
    const matchSearch =
      d.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      d.license_number?.toLowerCase().includes(search.toLowerCase()) ||
      d.assigned_vehicle_reg?.toLowerCase().includes(search.toLowerCase());
    return matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Municipal Driver Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Driver licensing, shift duty verification, and vehicle assignments for Anand Municipal Corporation.
          </p>
        </div>

        {canManage && (
          <Button variant="primary" size="sm" icon={<Plus className="w-4 h-4" />} onClick={handleOpenAdd}>
            Register Driver Profile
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
              placeholder="Search driver name, license, vehicle..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              <Filter className="w-3.5 h-3.5" /> Status:
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="all">All Statuses</option>
              <option value="available">Available</option>
              <option value="on_duty">On Duty</option>
              <option value="off_duty">Off Duty</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Drivers Table */}
      <Card>
        {loading ? (
          <div className="p-8 text-center text-slate-500 text-sm">Loading AMC drivers...</div>
        ) : filteredDrivers.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <UserCheck className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p className="font-semibold text-slate-700">No driver profiles found</p>
            <p className="text-xs text-slate-400 mt-1">Add drivers from the approved accounts list.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 font-semibold text-xs uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-4">Driver Name</th>
                  <th className="py-3.5 px-4">License Number</th>
                  <th className="py-3.5 px-4">License Expiry</th>
                  <th className="py-3.5 px-4">Assigned Vehicle</th>
                  <th className="py-3.5 px-4">Availability</th>
                  {canManage && <th className="py-3.5 px-4 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDrivers.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{d.full_name}</div>
                      <div className="text-xs text-slate-400">{d.phone || d.email}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-mono text-xs font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 inline-block">
                        {d.license_number}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">{d.license_type}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-700">
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        {d.license_expiry}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-700">
                      {d.assigned_vehicle_reg ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-brand-700 bg-brand-50 px-2 py-1 rounded-md border border-brand-100">
                          <Truck className="w-3 h-3" /> {d.assigned_vehicle_reg}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">None</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          d.availability_status === 'available'
                            ? 'bg-emerald-100 text-emerald-700'
                            : d.availability_status === 'on_duty'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {d.availability_status === 'on_duty' ? 'On Duty' : d.availability_status.toUpperCase()}
                      </span>
                    </td>
                    {canManage && (
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(d)}
                            className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                            title="Edit Driver"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          {user?.role === 'admin' && (
                            <button
                              onClick={() => handleDelete(d.id, d.full_name)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Delete Driver"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              {editingDriver ? 'Edit Driver Profile' : 'Link Municipal Driver Profile'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter municipal heavy commercial driving license details.
            </p>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {!editingDriver && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Select Driver User Account *
                  </label>
                  <select
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                    required
                  >
                    <option value="" disabled>-- Select Verified Driver Account --</option>
                    {candidateUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.full_name} ({u.email})
                      </option>
                    ))}
                    {candidateUsers.length === 0 && (
                      <option value="" disabled>No unlinked driver accounts found (all registered drivers are linked)</option>
                    )}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  License Number *
                </label>
                <input
                  type="text"
                  placeholder="e.g. GJ2320180045812"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-mono uppercase focus:ring-2 focus:ring-brand-500/20"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    License Type
                  </label>
                  <select
                    value={licenseType}
                    onChange={(e) => setLicenseType(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    <option value="HMV Commercial Heavy">HMV Commercial</option>
                    <option value="LMV Transport">LMV Transport</option>
                    <option value="Heavy Machinery">Heavy Machinery</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Expiry Date *
                  </label>
                  <input
                    type="date"
                    value={licenseExpiry}
                    onChange={(e) => setLicenseExpiry(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Assigned Vehicle
                </label>
                <select
                  value={assignedVehicleId}
                  onChange={(e) => setAssignedVehicleId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                >
                  <option value="">None / Unassigned</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.registration_number} - {v.vehicle_type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Availability Status
                </label>
                <select
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                >
                  <option value="available">Available</option>
                  <option value="on_duty">On Duty</option>
                  <option value="off_duty">Off Duty</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button variant="outline" size="sm" type="button" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" isLoading={submitting}>
                  {editingDriver ? 'Save Changes' : 'Create Profile'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
