import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const routeNames: Record<string, string> = {
  dashboard: 'Dashboard',
  'live-map': 'Live Fleet Map',
  vehicles: 'Municipal Vehicles',
  drivers: 'Driver Directory',
  'wards-service-points': 'Wards & Service Points',
  'duty-routes': 'Duty & Routes',
  trips: 'Trip Logs',
  'fuel-management': 'Fuel Records',
  maintenance: 'Maintenance & Service',
  alerts: 'Operational Alerts',
  reports: 'Reports & Analytics',
  settings: 'System Settings',
};

export const Breadcrumb: React.FC = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  return (
    <nav className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
      <Link
        to="/dashboard"
        className="flex items-center gap-1 hover:text-brand-600 transition-colors"
      >
        <Home className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">AMC Fleet</span>
      </Link>
      {pathnames.map((value, index) => {
        const to = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;
        const displayName = routeNames[value] || value.replace(/-/g, ' ');

        return (
          <React.Fragment key={to}>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            {isLast ? (
              <span className="font-bold text-slate-800 capitalize">
                {displayName}
              </span>
            ) : (
              <Link
                to={to}
                className="hover:text-brand-600 transition-colors capitalize"
              >
                {displayName}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

