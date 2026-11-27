import React from 'react';
import { GovTopBar } from '../components/layout/GovTopBar';
import { Navbar } from '../components/layout/Navbar';
import { GovFooter } from '../components/layout/GovFooter';
import { DriverDashboard } from '../components/driver/DriverDashboard';

export const DriverPortalPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans flex flex-col">
      <GovTopBar />
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        <DriverDashboard />
      </main>

      <GovFooter />
    </div>
  );
};
