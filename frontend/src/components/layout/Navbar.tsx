import React, { useState } from 'react';
import { NavLink as RouterNavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useCivic } from '../../context/CivicContext';
import {
  Home,
  LogIn,
  UserPlus,
  LayoutDashboard,
  ShieldCheck,
  Truck,
  LogOut,
  Menu,
  X,
  MapPin,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { t } = useCivic();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  // Compute Active identity badge role label and zone indicator
  const getRoleLabel = () => {
    if (!user) return 'PUBLIC';
    if (user.role === 'admin') return 'ADMIN';
    if (user.role === 'officer') return 'OFFICER';
    if (user.role === 'driver') return 'DRIVER';
    return String(user.role).toUpperCase();
  };

  const getZoneCode = () => {
    return 'AND-01';
  };

  return (
    <nav className="sticky top-0 z-40 bg-[#122c4f] text-white shadow-md border-b border-[#0a192f]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex items-center justify-between h-13">
          {/* Left: Brand navigation links */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Public Link */}
            <RouterNavLink
              to="/"
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3 py-2 text-xs font-bold uppercase tracking-wider rounded transition-colors ${
                  isActive
                    ? 'bg-[#0a192f] text-amber-400 border-b-2 border-[#e87722]'
                    : 'text-slate-200 hover:bg-[#1a3a64] hover:text-white'
                }`
              }
            >
              <Home className="w-4 h-4" />
              <span>{t('Home', 'મુખ્ય પૃષ્ઠ')}</span>
            </RouterNavLink>

            {/* Role Scoped Authenticated Navigation */}
            {isAuthenticated ? (
              <>
                {/* Officer & Admin Console */}
                {(user?.role === 'officer' || user?.role === 'admin') && (
                  <RouterNavLink
                    to="/dashboard"
                    className={({ isActive }) =>
                      `flex items-center gap-1.5 px-3 py-2 text-xs font-bold uppercase tracking-wider rounded transition-colors ${
                        isActive
                          ? 'bg-[#0a192f] text-amber-400 border-b-2 border-[#e87722]'
                          : 'text-slate-200 hover:bg-[#1a3a64] hover:text-white'
                      }`
                    }
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>{t('Operations Console', 'ઓપરેશન્સ કન્સોલ')}</span>
                  </RouterNavLink>
                )}

                {/* Admin Approvals Queue */}
                {user?.role === 'admin' && (
                  <RouterNavLink
                    to="/admin/users"
                    className={({ isActive }) =>
                      `flex items-center gap-1.5 px-3 py-2 text-xs font-bold uppercase tracking-wider rounded transition-colors ${
                        isActive
                          ? 'bg-[#0a192f] text-amber-400 border-b-2 border-[#e87722]'
                          : 'text-slate-200 hover:bg-[#1a3a64] hover:text-white'
                      }`
                    }
                  >
                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                    <span>{t('Approvals Queue', 'મંજૂરી કતાર')}</span>
                  </RouterNavLink>
                )}

                {/* Field Driver Portal */}
                {user?.role === 'driver' && (
                  <RouterNavLink
                    to="/driver/portal"
                    className={({ isActive }) =>
                      `flex items-center gap-1.5 px-3 py-2 text-xs font-bold uppercase tracking-wider rounded transition-colors ${
                        isActive
                          ? 'bg-[#0a192f] text-amber-400 border-b-2 border-[#e87722]'
                          : 'text-slate-200 hover:bg-[#1a3a64] hover:text-white'
                      }`
                    }
                  >
                    <Truck className="w-4 h-4 text-emerald-400" />
                    <span>{t('Field Driver Portal', 'ડ્રાઇવર પોર્ટલ')}</span>
                  </RouterNavLink>
                )}
              </>
            ) : null}
          </div>

          {/* Right: Identity badge & Auth buttons (Desktop) */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-3">
                {/* Active identity badge with zone indicator (e.g. Role: OFFICER | AND) */}
                <div className="flex items-center gap-2 bg-[#0a192f] border border-slate-700/80 px-3 py-1 rounded text-xs">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-bold tracking-wider text-slate-200">
                    Role: <span className="text-amber-400 font-black">{getRoleLabel()}</span>
                  </span>
                  <span className="text-slate-600">|</span>
                  <span className="text-slate-300 font-mono text-[11px] flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#e87722]" />
                    {getZoneCode()}
                  </span>
                </div>

                <div className="text-right">
                  <span className="block text-xs font-bold text-white leading-tight">
                    {user.full_name}
                  </span>
                  <span className="block text-[10px] text-slate-300 font-mono truncate max-w-[130px]">
                    {user.email}
                  </span>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-rose-300 hover:text-white bg-rose-950/40 hover:bg-rose-900 border border-rose-800/80 rounded transition-colors"
                  title="Log Out of Municipal Session"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t('Logout', 'લૉગ આઉટ')}</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {/* Sign In Button (#0e6b5e) */}
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white bg-[#0e6b5e] hover:bg-[#0b544a] border border-[#128a79] rounded shadow-xs transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{t('Sign In', 'સાઇન ઇન')}</span>
                </Link>

                {/* Sign Up Button (#e87722) */}
                <Link
                  to="/login?action=register"
                  className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white bg-[#e87722] hover:bg-[#d06719] border border-amber-600 rounded shadow-xs transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{t('Sign Up', 'નોંધણી કરો')}</span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded text-slate-200 hover:text-white hover:bg-slate-800"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0a192f] border-t border-slate-800 px-4 pt-2 pb-4 space-y-2">
          {isAuthenticated && user && (
            <div className="p-2.5 rounded bg-[#122c4f] border border-slate-700 text-xs text-slate-200 mb-3">
              <div className="font-bold text-white">{user.full_name}</div>
              <div className="text-amber-400 font-mono text-[11px] mt-0.5">
                Role: {getRoleLabel()} | Zone: {getZoneCode()}
              </div>
            </div>
          )}

          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded text-xs font-bold uppercase tracking-wider text-slate-200 hover:bg-[#122c4f]"
          >
            {t('Home', 'મુખ્ય પૃષ્ઠ')}
          </Link>

          {isAuthenticated ? (
            <>
              {(user?.role === 'officer' || user?.role === 'admin') && (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded text-xs font-bold uppercase tracking-wider text-amber-300 hover:bg-[#122c4f]"
                >
                  {t('Operations Console', 'ઓપરેશન્સ કન્સોલ')}
                </Link>
              )}
              {user?.role === 'admin' && (
                <Link
                  to="/admin/users"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded text-xs font-bold uppercase tracking-wider text-amber-300 hover:bg-[#122c4f]"
                >
                  {t('Approvals Queue', 'મંજૂરી કતાર')}
                </Link>
              )}
              {user?.role === 'driver' && (
                <Link
                  to="/driver/portal"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded text-xs font-bold uppercase tracking-wider text-emerald-300 hover:bg-[#122c4f]"
                >
                  {t('Field Driver Portal', 'ડ્રાઇવર પોર્ટલ')}
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 rounded text-xs font-bold uppercase tracking-wider text-rose-300 hover:bg-rose-950"
              >
                {t('Logout', 'લૉગ આઉટ')}
              </button>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2 text-xs font-bold uppercase tracking-wider text-white bg-[#0e6b5e] rounded"
              >
                {t('Sign In', 'સાઇન ઇન')}
              </Link>
              <Link
                to="/login?action=register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2 text-xs font-bold uppercase tracking-wider text-white bg-[#e87722] rounded"
              >
                {t('Sign Up', 'નોંધણી')}
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};
