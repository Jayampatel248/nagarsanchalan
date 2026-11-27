import React, { useState } from 'react';
import {
  Menu,
  MapPin,
  Bell,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

interface TopHeaderProps {
  onMobileMenuToggle: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ onMobileMenuToggle }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const notifications = [
    { id: 1, title: 'Corridor Geofence Alert', detail: 'Vehicle GJ-23-GB-2089 diverted 180m beyond Ward 1 boundary.', time: '8m ago', unread: true },
    { id: 2, title: 'Vehicle Maintenance Due', detail: 'Garbage Truck GJ-23-GT-01 due for 5,000km municipal service check.', time: '45m ago', unread: true },
    { id: 3, title: 'Morning Shift Handover', detail: 'Ward 2 Solid Waste Collection completed (100% CP Verified).', time: '2h ago', unread: false },
  ];

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-slate-200 py-2 px-4 sm:px-6 shadow-xs">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Hamburger + Context Indicators */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMobileMenuToggle}
            className="lg:hidden p-1.5 rounded bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200"
            aria-label="Open mobile sidebar menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Anand City Operational Context Pill */}
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#122c4f]/5 border border-[#122c4f]/15 text-xs font-bold text-[#122c4f]">
              <img src="/logo.png" alt="AMC" className="w-4 h-4 object-contain" />
              <span>Anand Municipal Corporation (Anand City)</span>
            </span>

            {/* Zone Boundary Indicator */}
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 font-mono">
              <MapPin className="w-3.5 h-3.5 text-[#0e6b5e]" />
              <span>Zone: Anand City Central / AMC-W01</span>
            </span>
          </div>
        </div>

        {/* Right: User identity avatar, role badge, notifications, and direct Log Out */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded bg-slate-50 border border-slate-200 text-slate-600 hover:text-[#122c4f] hover:bg-slate-100 transition-colors"
              title="Operational Alerts"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#b91c1c]" />
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded bg-white border border-slate-200 shadow-xl p-3 z-50 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 mb-2">
                  <span className="font-bold uppercase tracking-wider text-[#122c4f]">
                    Municipal Telemetry Alerts ({notifications.filter((n) => n.unread).length})
                  </span>
                  <span
                    onClick={() => setShowNotifications(false)}
                    className="text-[11px] text-[#e87722] cursor-pointer hover:underline font-semibold"
                  >
                    Close
                  </span>
                </div>
                <div className="space-y-2">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-2 rounded border text-xs ${
                        n.unread ? 'bg-amber-50/60 border-amber-200' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold text-slate-900">
                        <span>{n.title}</span>
                        <span className="text-[10px] text-slate-400 font-normal">{n.time}</span>
                      </div>
                      <p className="text-slate-600 mt-0.5">{n.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Identity Avatar & Role Badge */}
          {user && (
            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded bg-[#122c4f] text-white font-black flex items-center justify-center text-xs flex-shrink-0 border border-slate-300">
                {user.full_name?.charAt(0) || 'O'}
              </div>

              <div className="hidden sm:block text-left">
                <span className="block text-xs font-bold text-slate-900 leading-tight">
                  {user.full_name}
                </span>
                <span className="inline-block px-1.5 py-0.2 rounded text-[9px] font-black uppercase tracking-wider bg-[#122c4f]/10 text-[#122c4f]">
                  {user.role}
                </span>
              </div>
            </div>
          )}

          {/* Direct Log Out Button */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded transition-colors"
            title="Log out of session"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Log Out</span>
          </button>
        </div>
      </div>
    </header>
  );
};
