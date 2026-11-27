import React from 'react';
import { ShieldCheck, Award } from 'lucide-react';
import { AdminUserManagement } from '../components/admin/AdminUserManagement';

export const AdminUsersPage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-slate-200/60">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-black uppercase tracking-wider">
              <ShieldCheck className="w-3 h-3 text-purple-600" />
              Central Administration
            </span>
            <span className="text-xs text-slate-400 font-medium">• Anand Municipal Corporation</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            User Management & Registration Approvals
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Approve or reject municipal registration requests, provision Fleet Officers & Vehicle Drivers, modify roles, and enforce security access controls.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200/80 shadow-xs text-xs font-bold text-slate-700 self-start sm:self-auto">
          <Award className="w-4 h-4 text-emerald-500" />
          <span>SFIC Gujarat 2026 • PS000169</span>
        </div>
      </div>

      {/* Main Admin Management Workspace */}
      <AdminUserManagement />
    </div>
  );
};

export default AdminUsersPage;

