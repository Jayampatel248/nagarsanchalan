import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { GovTopBar } from './GovTopBar';
import { Navbar } from './Navbar';
import { GovFooter } from './GovFooter';
import { useAuth } from '../../hooks/useAuth';

export const AppLayout: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const isDriver = user?.role === 'driver';

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col font-sans">
      {/* Official Government Top Bar: Tricolor ribbon, telemetry strip, official masthead */}
      <GovTopBar />

      {/* Main Solid Navy Navigation Bar */}
      <Navbar />

      {/* Main Workspace Body with Sidebar & Operations Canvas */}
      <div className="flex-1 flex min-h-0">
        {/* Dark Charcoal (#0a192f) Sidebar with 12 modules - HIDDEN FOR DRIVERS */}
        {!isDriver && (
          <Sidebar
            isMobileOpen={isMobileMenuOpen}
            onMobileClose={() => setIsMobileMenuOpen(false)}
          />
        )}

        {/* Dynamic Workspace Container */}
        <div className="flex-1 flex flex-col min-w-0 transition-all duration-200">
          {/* White Top Command Bar - HIDDEN FOR DRIVERS */}
          {!isDriver && (
            <TopHeader onMobileMenuToggle={() => setIsMobileMenuOpen(true)} />
          )}

          {/* Operations Canvas Route Outlet */}
          <main className="flex-1 px-4 sm:px-6 py-6 max-w-7xl w-full mx-auto">
            <Outlet />
          </main>
        </div>
      </div>

      {/* 4-Column Municipal Footer */}
      <GovFooter />
    </div>
  );
};
