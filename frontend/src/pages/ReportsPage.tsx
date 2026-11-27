import React, { useState, useEffect } from 'react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Download, RefreshCw, Truck, Navigation, Fuel, Wrench } from 'lucide-react';
import { operationsService, FleetReportSummary } from '../services/operationsService';

export const ReportsPage: React.FC = () => {
  const [summary, setSummary] = useState<FleetReportSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchSummary = async () => {
    try {
      setLoading(true);
      const data = await operationsService.getSummaryReport();
      setSummary(data);
    } catch (err) {
      console.error('Failed to load summary reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const handleExportCSV = () => {
    if (!summary) return;
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'Metric,Value\n' +
      `Total Vehicles,${summary.total_vehicles}\n` +
      `Active Vehicles,${summary.active_vehicles}\n` +
      `Available Vehicles,${summary.available_vehicles}\n` +
      `Maintenance Vehicles,${summary.maintenance_vehicles}\n` +
      `Total Drivers,${summary.total_drivers}\n` +
      `Trips Completed,${summary.trips_completed}\n` +
      `Active In-Progress Trips,${summary.trips_in_progress}\n` +
      `Distance Covered (KM),${summary.total_distance_km}\n` +
      `Total Fuel Consumed (L),${summary.total_fuel_liters}\n` +
      `Fuel Expenditure (INR),${summary.total_fuel_expenditure_inr}\n` +
      `Maintenance Cost (INR),${summary.total_maintenance_expenditure_inr}\n` +
      `Total Alerts,${summary.total_alerts_count}\n` +
      `Fleet Utilization (%),${summary.fleet_utilization_percent}%\n`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `CivicTrack_AMC_Fleet_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Municipal Operational Analytics & Reports
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time calculations strictly derived from Anand Municipal Corporation fleet database records.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
            onClick={fetchSummary}
          >
            Refresh Data
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<Download className="w-3.5 h-3.5" />}
            onClick={handleExportCSV}
          >
            Export CSV Summary
          </Button>
        </div>
      </div>

      {loading && !summary ? (
        <div className="p-12 text-center text-sm text-slate-500">Computing municipal fleet metrics...</div>
      ) : summary ? (
        <>
          {/* Top High-Level Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center font-black">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Fleet Utilization</span>
                <span className="text-2xl font-black text-slate-900">{summary.fleet_utilization_percent}%</span>
                <span className="text-xs text-slate-500">{summary.active_vehicles} of {summary.total_vehicles} on duty</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black">
                <Navigation className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Total Distance</span>
                <span className="text-2xl font-black text-slate-900">{summary.total_distance_km} km</span>
                <span className="text-xs text-slate-500 font-semibold">{summary.trips_in_progress} live trips • {summary.trips_completed} completed</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-black">
                <Fuel className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Fuel Expended</span>
                <span className="text-2xl font-black text-slate-900">₹{summary.total_fuel_expenditure_inr.toLocaleString('en-IN')}</span>
                <span className="text-xs text-slate-500">{summary.total_fuel_liters} L refilled</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-black">
                <Wrench className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Maintenance Cost</span>
                <span className="text-2xl font-black text-slate-900">₹{summary.total_maintenance_expenditure_inr.toLocaleString('en-IN')}</span>
                <span className="text-xs text-slate-500">{summary.maintenance_vehicles} currently in workshop</span>
              </div>
            </div>
          </div>

          {/* Breakdown Tables & Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card title="Vehicle Availability Breakdown" subtitle="Current depot operational status">
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-sm font-semibold text-slate-700">Total Registered Vehicles</span>
                  <span className="font-mono font-bold text-slate-900">{summary.total_vehicles}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50/60 border border-emerald-100 text-emerald-800">
                  <span className="text-sm font-semibold">Active On Duty</span>
                  <span className="font-mono font-bold">{summary.active_vehicles}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-blue-50/60 border border-blue-100 text-blue-800">
                  <span className="text-sm font-semibold">Available in Depot</span>
                  <span className="font-mono font-bold">{summary.available_vehicles}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-amber-50/60 border border-amber-100 text-amber-800">
                  <span className="text-sm font-semibold">Under Maintenance</span>
                  <span className="font-mono font-bold">{summary.maintenance_vehicles}</span>
                </div>
              </div>
            </Card>

            <Card title="Operational Dispatch & Incidents" subtitle="Driver and route compliance tracking">
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-sm font-semibold text-slate-700">Total Registered Drivers</span>
                  <span className="font-mono font-bold text-slate-900">{summary.total_drivers}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-teal-50/60 border border-teal-100 text-teal-800">
                  <span className="text-sm font-semibold">Active Drivers on Shift</span>
                  <span className="font-mono font-bold">{summary.active_drivers}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-blue-50/60 border border-blue-100 text-blue-800">
                  <span className="text-sm font-semibold">Active In-Progress Trips</span>
                  <span className="font-mono font-bold">{summary.trips_in_progress}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-sm font-semibold text-slate-700">Total Route Deviation Alerts</span>
                  <span className="font-mono font-bold text-slate-900">{summary.total_alerts_count}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-rose-50/60 border border-rose-100 text-rose-800">
                  <span className="text-sm font-semibold">Unresolved Incidents</span>
                  <span className="font-mono font-bold">{summary.unresolved_alerts_count}</span>
                </div>
              </div>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
};
