import React, { useState } from 'react';
import { NavLink as RouterNavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Truck,
  Users,
  Map,
  CalendarDays,
  Navigation,
  Fuel,
  Wrench,
  AlertOctagon,
  FileText,
  ShieldCheck,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export interface CivicNavItem {
  id: string;
  moduleNumber: number;
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  adminOnly?: boolean;
}

export const municipalModules: CivicNavItem[] = [
  { id: 'dashboard', moduleNumber: 1, label: 'Main Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { id: 'vehicles', moduleNumber: 2, label: 'Vehicles', path: '/vehicles', icon: Truck },
  { id: 'drivers', moduleNumber: 3, label: 'Drivers', path: '/drivers', icon: Users },
  { id: 'wards', moduleNumber: 4, label: 'Wards & Routes', path: '/wards-service-points', icon: Map },
  { id: 'trips', moduleNumber: 5, label: 'Trip Scheduling', path: '/trips', icon: CalendarDays },
  { id: 'live-gps', moduleNumber: 6, label: 'Live GPS', path: '/live-map', icon: Navigation },
  { id: 'fuel', moduleNumber: 7, label: 'Fuel', path: '/fuel-management', icon: Fuel },
  { id: 'maintenance', moduleNumber: 8, label: 'Maintenance', path: '/maintenance', icon: Wrench },
  { id: 'breakdowns', moduleNumber: 9, label: 'Breakdowns', path: '/alerts', icon: AlertOctagon },
  { id: 'records', moduleNumber: 10, label: 'Records', path: '/reports?tab=audit', icon: FileText },
];

interface SidebarProps {
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
  activeModuleId?: string;
  onSelectModule?: (id: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isMobileOpen,
  onMobileClose,
  activeModuleId,
  onSelectModule,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Strict role protection: Drivers must never see the municipal operations sidebar
  if (user?.role === 'driver') {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navContent = (
    <div className="flex flex-col h-full justify-between p-3 text-slate-200 bg-[#0a192f] border-r border-slate-800 font-sans">
      {/* Top Header inside sidebar */}
      <div className="flex-shrink-0">
        <div className="flex items-center justify-between pb-3.5 pt-1 px-1.5 border-b border-slate-800">
          <RouterNavLink to="/dashboard" className="flex items-center gap-2 overflow-hidden">
            <div className="w-8 h-8 rounded flex items-center justify-center flex-shrink-0">
              <img src="/logo.png" alt="AMC Emblem" className="w-full h-full object-contain" />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col">
                <span className="text-sm font-black text-white tracking-tight leading-none">
                  NagarSanchalan
                </span>
                <span className="text-[10px] text-amber-400 font-semibold mt-0.5">
                  Anand Fleet OS
                </span>
              </div>
            )}
          </RouterNavLink>

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex w-6 h-6 rounded bg-slate-800/80 hover:bg-slate-700 items-center justify-center text-slate-300 hover:text-white transition-colors"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* User Approvals Queue (Admin Only) */}
        {user?.role === 'admin' && (
          <div className="mt-2.5 px-1">
            <RouterNavLink
              to="/admin/users"
              onClick={onMobileClose}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-[#122c4f] text-amber-400 border-l-4 border-[#e87722]'
                    : 'text-purple-300 bg-purple-950/30 hover:bg-purple-950/60 border border-purple-800/40'
                } ${isCollapsed ? 'justify-center px-1' : ''}`
              }
            >
              <ShieldCheck className="w-4 h-4 text-amber-400 flex-shrink-0" />
              {!isCollapsed && <span>User Approvals Queue</span>}
            </RouterNavLink>
          </div>
        )}

        {/* 12 Modules Header */}
        {!isCollapsed && (
          <div className="px-2 pt-3 pb-1 text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span>OPERATIONAL MODULES</span>
            <span className="text-[9px] text-amber-400 font-mono">12 NODES</span>
          </div>
        )}

        {/* 12 Modules Nav List */}
        <nav className="my-1 space-y-1 overflow-y-auto max-h-[calc(100vh-250px)] pr-1">
          {municipalModules.map((item) => {
            const Icon = item.icon;
            const isCustomActive = activeModuleId ? activeModuleId === item.id : false;

            return (
              <RouterNavLink
                key={item.id}
                to={item.path}
                onClick={() => {
                  if (onSelectModule) onSelectModule(item.id);
                  if (onMobileClose) onMobileClose();
                }}
                className={({ isActive }) => {
                  const active = isCustomActive || isActive;
                  return `flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium transition-all group relative ${
                    active
                      ? 'bg-[#122c4f] text-amber-300 border-l-4 border-[#e87722] font-bold shadow-xs'
                      : 'text-slate-300 hover:bg-[#122c4f]/60 hover:text-white border-l-4 border-transparent'
                  } ${isCollapsed ? 'justify-center px-1' : ''}`;
                }}
              >
                {({ isActive }) => {
                  const active = isCustomActive || isActive;
                  return (
                    <>
                      <Icon
                        className={`w-4 h-4 flex-shrink-0 ${
                          active ? 'text-amber-400' : 'text-slate-400 group-hover:text-slate-200'
                        }`}
                      />
                      {!isCollapsed && (
                        <div className="flex items-center justify-between flex-1 truncate">
                          <span className="truncate">
                            <span className="text-[10px] font-mono text-slate-500 mr-1.5 font-bold">
                              {item.moduleNumber}.
                            </span>
                            {item.label}
                          </span>
                        </div>
                      )}

                      {/* Tooltip for collapsed view */}
                      {isCollapsed && (
                        <div className="absolute left-full ml-2 px-2.5 py-1 bg-slate-900 border border-slate-700 text-white text-xs font-medium rounded opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap shadow-xl">
                          {item.moduleNumber}. {item.label}
                        </div>
                      )}
                    </>
                  );
                }}
              </RouterNavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Identity & Direct Logout */}
      <div className="pt-3 mt-auto border-t border-slate-800 space-y-2">
        {!isCollapsed && user && (
          <div className="p-2 rounded bg-slate-900/90 border border-slate-800 flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-[#122c4f] border border-amber-500 text-amber-300 font-black flex items-center justify-center text-xs flex-shrink-0">
              {user.full_name?.charAt(0) || 'U'}
            </div>
            <div className="overflow-hidden flex-1 text-left">
              <div className="text-xs font-bold text-white truncate leading-tight">
                {user.full_name}
              </div>
              <div className="text-[10px] text-amber-400 font-mono uppercase font-bold flex items-center gap-1">
                <span>{user.role}</span>
                <span className="text-slate-500">|</span>
                <span className="text-slate-300">GJ-23</span>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-rose-300 hover:text-white bg-rose-950/40 hover:bg-rose-900/80 border border-rose-900/60 rounded transition-colors ${
            isCollapsed ? 'justify-center px-1' : ''
          }`}
          title="Log Out of Municipal Operations"
        >
          <LogOut className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
          {!isCollapsed && <span>Log Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Dark Charcoal Sidebar (#0a192f) */}
      <aside
        className={`hidden lg:flex flex-col flex-shrink-0 transition-all duration-200 ease-in-out bg-[#0a192f] shadow-lg z-30 ${
          isCollapsed ? 'w-16' : 'w-60'
        }`}
      >
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity"
            onClick={onMobileClose}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-[#0a192f] shadow-2xl z-10">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};
