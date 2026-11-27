import React, { useState, useEffect } from 'react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { AlertTriangle, CheckCircle, User, Clock } from 'lucide-react';
import { fleetService, RouteDeviationAlert } from '../services/fleetService';
import { useAuth } from '../context/AuthContext';

export const AlertsPage: React.FC = () => {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<RouteDeviationAlert[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const data = await fleetService.getAlerts(statusFilter);
      setAlerts(data);
    } catch (err) {
      console.error('Failed to fetch alerts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [statusFilter]);

  const handleAcknowledge = async (id: number) => {
    try {
      setActionLoadingId(id);
      await fleetService.acknowledgeAlert(id);
      fetchAlerts();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to acknowledge alert.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleResolve = async (id: number) => {
    try {
      setActionLoadingId(id);
      await fleetService.resolveAlert(id);
      fetchAlerts();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to resolve alert.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const canManage = user?.role === 'admin' || user?.role === 'officer';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Route Deviation & Geofence Alerts
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time rule-based notifications for municipal vehicles leaving assigned Anand operational corridors.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="all">All Alerts</option>
            <option value="unacknowledged">Unacknowledged Only</option>
            <option value="acknowledged">Acknowledged</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      {/* Alerts Table */}
      <Card title="Live Incident Feed" subtitle="Calculated via haversine distance vs route corridor buffer">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading alerts...</div>
        ) : alerts.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <CheckCircle className="w-12 h-12 mx-auto text-emerald-400 mb-2" />
            <p className="font-semibold text-slate-700">No route deviations detected</p>
            <p className="text-xs text-slate-400 mt-1">
              All active AMC vehicles are operating within permitted corridor buffers.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500 font-semibold text-xs uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Severity & Vehicle</th>
                  <th className="py-3 px-4">Driver</th>
                  <th className="py-3 px-4">Deviation Distance</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Status</th>
                  {canManage && <th className="py-3 px-4 text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {alerts.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0" />
                        <div>
                          <div className="font-mono font-bold text-slate-900 text-xs">
                            {a.vehicle_reg || `Vehicle #${a.vehicle_id}`}
                          </div>
                          <div className="text-[11px] text-slate-400">Trip #{a.trip_id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs font-medium text-slate-800">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        {a.driver_name || `Driver #${a.driver_id}`}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded text-xs border border-rose-100">
                        {a.deviation_distance_meters}m off-route
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {new Date(a.timestamp).toLocaleTimeString()}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          a.status === 'unacknowledged'
                            ? 'bg-rose-100 text-rose-700 animate-pulse'
                            : a.status === 'acknowledged'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {a.status.toUpperCase()}
                      </span>
                    </td>
                    {canManage && (
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {a.status === 'unacknowledged' && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-xs"
                              onClick={() => handleAcknowledge(a.id)}
                              isLoading={actionLoadingId === a.id}
                            >
                              Acknowledge
                            </Button>
                          )}
                          {a.status !== 'resolved' && (
                            <Button
                              variant="primary"
                              size="sm"
                              className="text-xs"
                              onClick={() => handleResolve(a.id)}
                              isLoading={actionLoadingId === a.id}
                            >
                              Resolve
                            </Button>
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
    </div>
  );
};
