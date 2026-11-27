import React from 'react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { MunicipalAlert } from '../../types/dashboard';
import { AlertTriangle, Info, ShieldAlert, Check } from 'lucide-react';
import { formatTimeAgo } from '../../utils/formatters';

interface RecentAlertsProps {
  alerts: MunicipalAlert[];
}

export const RecentAlerts: React.FC<RecentAlertsProps> = ({ alerts }) => {
  const getSeverityIcon = (sev: MunicipalAlert['severity']) => {
    switch (sev) {
      case 'critical':
        return <ShieldAlert className="w-4 h-4 text-rose-600" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      default:
        return <Info className="w-4 h-4 text-sky-600" />;
    }
  };

  const getSeverityBadge = (sev: MunicipalAlert['severity']) => {
    switch (sev) {
      case 'critical':
        return <Badge variant="danger" size="sm" dot>Critical</Badge>;
      case 'warning':
        return <Badge variant="warning" size="sm" dot>Warning</Badge>;
      default:
        return <Badge variant="info" size="sm" dot>Notice</Badge>;
    }
  };

  return (
    <Card
      title="Recent Municipal Fleet Alerts"
      subtitle="Automated route, geofence, and breakdown triggers"
      action={
        <span className="text-xs font-bold text-brand-600 hover:underline cursor-pointer">
          Manage Alerts ({alerts.length}) →
        </span>
      }
    >
      <div className="space-y-3 pt-1">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className="p-3.5 rounded-xl border border-slate-100 hover:border-slate-200 bg-white hover:bg-slate-50/50 transition-all duration-200"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 p-1 rounded-lg bg-slate-50 flex-shrink-0">
                  {getSeverityIcon(alert.severity)}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-slate-800">
                      {alert.alert_type}
                    </span>
                    <span className="text-xs font-extrabold text-brand-600 bg-blue-50 px-2 py-0.5 rounded-md">
                      {alert.vehicle_no}
                    </span>
                    {getSeverityBadge(alert.severity)}
                  </div>
                  <p className="text-xs text-slate-600 font-medium mt-1 leading-relaxed">
                    {alert.description}
                  </p>
                  <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-400">
                    <span>{alert.ward}</span>
                    <span>•</span>
                    <span>{formatTimeAgo(alert.timestamp)}</span>
                  </div>
                </div>
              </div>

              <button
                className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-800 flex items-center gap-1 flex-shrink-0 transition-colors"
                title="Acknowledge alert"
              >
                <Check className="w-3 h-3" />
                <span className="hidden sm:inline">Acknowledge</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
