import React, { useState, useEffect } from 'react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Fuel, Plus, AlertTriangle, ShieldCheck, Search, AlertCircle, Navigation } from 'lucide-react';
import { operationsService, FuelRecord } from '../services/operationsService';
import { fleetService, Vehicle } from '../services/fleetService';

export const FuelManagementPage: React.FC = () => {
  const [records, setRecords] = useState<FuelRecord[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [anomaliesOnly, setAnomaliesOnly] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');

  // Add Fuel Modal
  const [showModal, setShowModal] = useState<boolean>(false);
  const [vehicleId, setVehicleId] = useState<string>('');
  const [fuelDate, setFuelDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [fuelType, setFuelType] = useState<string>('Diesel');
  const [liters, setLiters] = useState<string>('40.0');
  const [costPerUnit, setCostPerUnit] = useState<string>('95.0');
  const [cost, setCost] = useState<string>('3800.0');
  const [receiptNo, setReceiptNo] = useState<string>('');
  const [pumpName] = useState<string>('AMC Municipal Fuel Depot, Anand');
  const [formError, setFormError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [fData, vData] = await Promise.all([
        operationsService.getFuelRecords(undefined, anomaliesOnly),
        fleetService.getVehicles(),
      ]);
      setRecords(fData);
      setVehicles(vData);
      if (vData.length > 0 && !vehicleId) {
        setVehicleId(String(vData[0].id));
      }
    } catch (err: any) {
      console.error('Failed to load fuel records:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [anomaliesOnly]);

  const handleOpenAdd = () => {
    setVehicleId(vehicles.length > 0 ? String(vehicles[0].id) : '');
    setFuelDate(new Date().toISOString().split('T')[0]);
    setFuelType('Diesel');
    setLiters('40.0');
    setCostPerUnit('95.0');
    setCost('3800.0');
    setReceiptNo('');
    setFormError('');
    setShowModal(true);
  };

  const handleLitersChange = (val: string) => {
    setLiters(val);
    const l = parseFloat(val);
    const cpu = parseFloat(costPerUnit);
    if (!isNaN(l) && !isNaN(cpu) && l > 0 && cpu > 0) {
      setCost((l * cpu).toFixed(2));
    }
  };

  const handleCostPerUnitChange = (val: string) => {
    setCostPerUnit(val);
    const cpu = parseFloat(val);
    const l = parseFloat(liters);
    if (!isNaN(l) && !isNaN(cpu) && l > 0 && cpu > 0) {
      setCost((l * cpu).toFixed(2));
    }
  };

  const handleCostChange = (val: string) => {
    setCost(val);
    const c = parseFloat(val);
    const l = parseFloat(liters);
    if (!isNaN(l) && !isNaN(c) && l > 0 && c > 0) {
      setCostPerUnit((c / l).toFixed(2));
    }
  };

  const handleCreateFuel = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!vehicleId || !liters || !cost) {
      setFormError('All fields marked * are required.');
      return;
    }

    try {
      setSubmitting(true);
      await operationsService.createFuelRecord({
        vehicle_id: Number(vehicleId),
        fuel_date: fuelDate,
        fuel_type: fuelType,
        liters_or_kg: parseFloat(liters),
        cost_inr: parseFloat(cost),
        receipt_number: receiptNo.trim() || undefined,
        petrol_pump_name: pumpName,
      });
      setShowModal(false);
      loadData();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save fuel log.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredRecords = records.filter((r) => {
    const s = search.toLowerCase();
    return (
      r.vehicle_reg?.toLowerCase().includes(s) ||
      r.receipt_number?.toLowerCase().includes(s) ||
      r.fuel_type?.toLowerCase().includes(s)
    );
  });

  const totalFuelLiters = records.reduce((acc, curr) => acc + curr.liters_or_kg, 0);
  const totalFuelCost = records.reduce((acc, curr) => acc + curr.cost_inr, 0);
  const anomalyCount = records.filter((r) => r.is_anomaly).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Municipal Fuel Management & Audit
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Fuel refill logs, cost per unit tracking, and transparent anomaly detection for Anand Municipal Corporation.
          </p>
        </div>

        <Button variant="primary" size="sm" icon={<Plus className="w-4 h-4" />} onClick={handleOpenAdd}>
          Log Fuel Refill
        </Button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Total Refill Volume</span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{totalFuelLiters.toFixed(1)} L</span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Fuel Expenditure</span>
          <span className="text-2xl font-black text-brand-700 mt-1 block">₹{totalFuelCost.toLocaleString('en-IN')}</span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Flagged Anomalies</span>
          <span className={`text-2xl font-black mt-1 block ${anomalyCount > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
            {anomalyCount} Logs
          </span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <Card>
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search vehicle, receipt..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={anomaliesOnly}
                onChange={(e) => setAnomaliesOnly(e.target.checked)}
                className="w-4 h-4 text-brand-600 rounded border-slate-300"
              />
              Show Anomalies Only
            </label>
          </div>
        </div>
      </Card>

      {/* Fuel Log Table */}
      <Card title="Refill Transaction Log" subtitle="Includes rule-based verification checks">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading fuel logs...</div>
        ) : filteredRecords.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <Fuel className="w-12 h-12 mx-auto text-slate-300 mb-2" />
            <p className="font-semibold text-slate-700">No fuel records found</p>
            <p className="text-xs text-slate-400 mt-1">Click 'Log Fuel Refill' to add transaction.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 font-semibold text-xs uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Date & Receipt</th>
                  <th className="py-3 px-4">Vehicle</th>
                  <th className="py-3 px-4">Fuel & Quantity</th>
                  <th className="py-3 px-4">Cost (INR)</th>
                  <th className="py-3 px-4">Cost / Unit</th>
                  <th className="py-3 px-4">Total KM Moved</th>
                  <th className="py-3 px-4">Audit Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{r.fuel_date}</div>
                      <div className="text-xs text-slate-400 font-mono">{r.receipt_number || 'Direct Refill'}</div>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-800 text-xs">
                      {r.vehicle_reg}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-slate-800">
                      {r.liters_or_kg} {r.fuel_type === 'CNG' ? 'kg' : 'L'} ({r.fuel_type})
                    </td>
                    <td className="py-3 px-4 font-bold text-brand-700 text-xs">
                      ₹{r.cost_inr.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 font-mono">
                      ₹{r.cost_per_unit}/unit
                    </td>
                    <td className="py-3 px-4 text-xs font-mono font-bold text-slate-800">
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <Navigation className="w-3 h-3 text-emerald-600" />
                        {r.total_km_moved != null
                          ? `${r.total_km_moved} km`
                          : `${vehicles.find((v) => v.id === r.vehicle_id)?.total_km_moved ?? 0} km`}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {r.is_anomaly ? (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200" title={r.anomaly_reason || ''}>
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                          REVIEW FLAGGED
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          VERIFIED
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add Refill Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h3 className="text-lg font-bold text-slate-900 mb-1">Log Fuel Refill</h3>
            <p className="text-xs text-slate-500 mb-4">
              Enter fuel dispenser volume, cost / unit rate, and total invoice cost.
            </p>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateFuel} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Vehicle *
                </label>
                <select
                  value={vehicleId}
                  onChange={(e) => setVehicleId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white font-mono"
                  required
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.registration_number} ({v.vehicle_type} - {v.fuel_type})
                    </option>
                  ))}
                </select>

                {/* Total Number of KM Moved from municipal dashboard */}
                {(() => {
                  const selVeh = vehicles.find((v) => String(v.id) === vehicleId);
                  return (
                    <div className="mt-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                          <Navigation className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                            Total Number of KM Moved
                          </span>
                          <span className="text-[11px] text-slate-400">
                            GPS telemetry distance from vehicle dashboard
                          </span>
                        </div>
                      </div>
                      <span className="text-sm font-black font-mono text-emerald-700 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-xs">
                        {selVeh?.total_km_moved != null ? selVeh.total_km_moved : 0} km
                      </span>
                    </div>
                  );
                })()}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Fuel Date *
                  </label>
                  <input
                    type="date"
                    value={fuelDate}
                    onChange={(e) => setFuelDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Fuel Type
                  </label>
                  <select
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    <option value="Diesel">Diesel</option>
                    <option value="CNG">CNG</option>
                    <option value="Petrol">Petrol</option>
                    <option value="Electric">Electric</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Volume (Liters/kg) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={liters}
                    onChange={(e) => handleLitersChange(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Cost / Unit (₹ Rate) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 95.00"
                    value={costPerUnit}
                    onChange={(e) => handleCostPerUnitChange(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Total Cost (₹ INR) *
                  </label>
                  <input
                    type="number"
                    step="1"
                    value={cost}
                    onChange={(e) => handleCostChange(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-mono font-bold text-slate-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Receipt / Voucher #
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. AMC-F-9921"
                    value={receiptNo}
                    onChange={(e) => setReceiptNo(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-mono uppercase"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button variant="outline" size="sm" type="button" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" isLoading={submitting}>
                  Save Fuel Entry
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
