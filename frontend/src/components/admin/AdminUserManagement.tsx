import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserCheck, 
  UserX, 
  Clock, 
  ShieldCheck, 
  Truck, 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  Check, 
  X, 
  Briefcase, 
  Building,
  RefreshCw,
  Power,
  Eye,
  AlertTriangle
} from 'lucide-react';
import { User, AdminUserStats, UserRole } from '../../types/auth';
import { adminService } from '../../services/adminService';
import { NoticeBanner } from '../feedback/NoticeBanner';

export const AdminUserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<AdminUserStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'warning' | 'info'; message: string } | null>(null);

  // Exact 6 tabs specified in requirements
  // 'all' | 'pending' | 'officers' | 'drivers' | 'approved' | 'rejected'
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'officers' | 'drivers' | 'approved' | 'rejected'>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [viewingUser, setViewingUser] = useState<User | null>(null);
  const [rejectingUser, setRejectingUser] = useState<User | null>(null);
  const [rejectionReasonInput, setRejectionReasonInput] = useState('Incomplete municipal documentation.');
  const [deletingUser, setDeletingUser] = useState<User | null>(null);

  // Add User Form State
  const [addForm, setAddForm] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'officer' as UserRole,
    department: 'Ward Fleet Operations',
    phone: '',
    employee_id: '',
    approval_status: 'approved' as const,
  });

  const loadData = async () => {
    setIsLoading(true);
    try {
      const statsData = await adminService.getStats();
      setStats(statsData);

      // Determine filters based on tab
      let statusParam = 'all';
      let roleParam = 'all';

      if (activeTab === 'pending') statusParam = 'pending';
      else if (activeTab === 'approved') statusParam = 'approved';
      else if (activeTab === 'rejected') statusParam = 'rejected';
      else if (activeTab === 'officers') roleParam = 'officer';
      else if (activeTab === 'drivers') roleParam = 'driver';

      const usersData = await adminService.getUsers({
        status: statusParam,
        role: roleParam,
        search: searchTerm,
      });
      setUsers(usersData);
    } catch (err: any) {
      setFeedback({ type: 'warning', message: err.message || 'Failed to load user management data.' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadData();
  };

  // 1-Click Status Approval
  const handleApprove = async (userId: number) => {
    try {
      await adminService.approveUser(userId);
      setFeedback({
        type: 'success',
        message: 'Municipal user registration APPROVED successfully. User can now log in.',
      });
      loadData();
    } catch (err: any) {
      setFeedback({ type: 'warning', message: err.message || 'Could not approve user.' });
    }
  };

  // Reject Submit with Reason Modal
  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingUser) return;
    try {
      await adminService.rejectUser(rejectingUser.id, rejectionReasonInput);
      setFeedback({
        type: 'warning',
        message: `Registration for ${rejectingUser.full_name} has been REJECTED.`,
      });
      setRejectingUser(null);
      setRejectionReasonInput('Incomplete municipal documentation.');
      loadData();
    } catch (err: any) {
      setFeedback({ type: 'warning', message: err.message || 'Could not reject user.' });
    }
  };

  // Toggle Active / Deactivate
  const handleToggleActive = async (userId: number) => {
    try {
      await adminService.toggleActive(userId);
      setFeedback({ type: 'success', message: 'User account status toggled successfully.' });
      loadData();
    } catch (err: any) {
      setFeedback({ type: 'warning', message: err.message || 'Could not toggle user active state.' });
    }
  };

  // Create User Submit
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addForm.full_name || !addForm.email || !addForm.password) {
      setFeedback({ type: 'warning', message: 'Please fill in all mandatory fields.' });
      return;
    }

    try {
      await adminService.createUser(addForm);
      setFeedback({ type: 'success', message: `New ${addForm.role.toUpperCase()} provisioned successfully.` });
      setIsAddModalOpen(false);
      setAddForm({
        full_name: '',
        email: '',
        password: '',
        role: 'officer',
        department: 'Ward Fleet Operations',
        phone: '',
        employee_id: '',
        approval_status: 'approved',
      });
      loadData();
    } catch (err: any) {
      setFeedback({ type: 'warning', message: err.message || 'Failed to add user.' });
    }
  };

  // Edit User Submit
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    try {
      await adminService.updateUser(editingUser.id, {
        full_name: editingUser.full_name,
        email: editingUser.email,
        role: editingUser.role,
        department: editingUser.department,
        phone: editingUser.phone,
        employee_id: editingUser.employee_id,
        approval_status: editingUser.approval_status || editingUser.status,
        status: editingUser.approval_status || editingUser.status,
        rejection_reason: editingUser.rejection_reason,
        is_active: editingUser.is_active,
      });
      setFeedback({ type: 'success', message: `User ${editingUser.full_name} updated successfully.` });
      setEditingUser(null);
      loadData();
    } catch (err: any) {
      setFeedback({ type: 'warning', message: err.message || 'Failed to update user details.' });
    }
  };

  // Delete User Submit
  const handleDeleteSubmit = async () => {
    if (!deletingUser) return;
    try {
      await adminService.deleteUser(deletingUser.id);
      setFeedback({ type: 'success', message: `User ${deletingUser.full_name} removed safely from municipal records.` });
      setDeletingUser(null);
      loadData();
    } catch (err: any) {
      setFeedback({ type: 'warning', message: err.message || 'Failed to delete user.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Feedback banner */}
      {feedback && (
        <NoticeBanner
          type={feedback.type}
          title="Admin User Management Notice"
          message={feedback.message}
          actionText="Dismiss"
          onAction={() => setFeedback(null)}
        />
      )}

      {/* ========================================================
          1. EXACT 6 REQUIRED SUMMARY CARDS (Prompt Section 3)
         ======================================================== */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Card 1: Total Users */}
        <div 
          onClick={() => setActiveTab('all')}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            activeTab === 'all'
              ? 'bg-blue-50/70 border-brand-500 shadow-sm ring-2 ring-brand-500/20'
              : 'bg-white border-slate-200/80 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Users</span>
            <Users className="w-4 h-4 text-brand-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{stats?.total_users ?? 0}</div>
          <span className="text-[10px] text-slate-400 font-medium">All municipal accounts</span>
        </div>

        {/* Card 2: Pending Approvals */}
        <div 
          onClick={() => setActiveTab('pending')}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            activeTab === 'pending'
              ? 'bg-amber-50/80 border-amber-500 shadow-sm ring-2 ring-amber-400/20'
              : 'bg-white border-slate-200/80 hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between text-amber-600 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Pending Approvals</span>
            <Clock className="w-4 h-4 text-amber-500 animate-pulse" />
          </div>
          <div className="text-2xl font-black text-amber-600">{stats?.pending_approvals ?? 0}</div>
          <span className="text-[10px] text-amber-600/80 font-bold">Awaiting review</span>
        </div>

        {/* Card 3: Approved Users */}
        <div 
          onClick={() => setActiveTab('approved')}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            activeTab === 'approved'
              ? 'bg-emerald-50/70 border-emerald-500 shadow-sm ring-2 ring-emerald-400/20'
              : 'bg-white border-slate-200/80 hover:border-emerald-300'
          }`}
        >
          <div className="flex items-center justify-between text-emerald-600 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Approved Users</span>
            <UserCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700">{stats?.approved_users ?? 0}</div>
          <span className="text-[10px] text-emerald-600 font-medium">Authorized staff</span>
        </div>

        {/* Card 4: Rejected Users */}
        <div 
          onClick={() => setActiveTab('rejected')}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            activeTab === 'rejected'
              ? 'bg-rose-50/70 border-rose-500 shadow-sm ring-2 ring-rose-400/20'
              : 'bg-white border-slate-200/80 hover:border-rose-300'
          }`}
        >
          <div className="flex items-center justify-between text-rose-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Rejected Users</span>
            <UserX className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-black text-rose-600">{stats?.rejected_users ?? 0}</div>
          <span className="text-[10px] text-rose-500/80 font-medium">Declined requests</span>
        </div>

        {/* Card 5: Active Fleet Officers */}
        <div 
          onClick={() => setActiveTab('officers')}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            activeTab === 'officers'
              ? 'bg-blue-50/70 border-blue-500 shadow-sm ring-2 ring-blue-400/20'
              : 'bg-white border-slate-200/80 hover:border-blue-300'
          }`}
        >
          <div className="flex items-center justify-between text-blue-600 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Active Fleet Officers</span>
            <ShieldCheck className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-blue-700">{stats?.active_fleet_officers ?? 0}</div>
          <span className="text-[10px] text-blue-600 font-medium">Ward supervisors</span>
        </div>

        {/* Card 6: Active Vehicle Drivers */}
        <div 
          onClick={() => setActiveTab('drivers')}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            activeTab === 'drivers'
              ? 'bg-teal-50/70 border-teal-500 shadow-sm ring-2 ring-teal-400/20'
              : 'bg-white border-slate-200/80 hover:border-teal-300'
          }`}
        >
          <div className="flex items-center justify-between text-teal-600 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Active Drivers</span>
            <Truck className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-black text-teal-700">{stats?.active_vehicle_drivers ?? 0}</div>
          <span className="text-[10px] text-teal-600 font-medium">Operational drivers</span>
        </div>
      </div>

      {/* ========================================================
          2. EXACT 6 REQUIRED TABS & TOOLBAR (Prompt Section 3)
         ======================================================== */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* The 6 exact tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {[
            { id: 'all', label: 'All Users' },
            { id: 'pending', label: 'Pending Requests', count: stats?.pending_approvals },
            { id: 'officers', label: 'Fleet Officers' },
            { id: 'drivers', label: 'Vehicle Drivers' },
            { id: 'approved', label: 'Approved Users' },
            { id: 'rejected', label: 'Rejected Users' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === tab.id
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && tab.count > 0 && (
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                  activeTab === tab.id ? 'bg-amber-400 text-slate-900' : 'bg-amber-500 text-white'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Search, Refresh & Add Actions */}
        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-60">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search user, ID, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:border-brand-500 outline-none transition-all"
            />
          </form>

          <button
            onClick={loadData}
            title="Refresh users list"
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition-all whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add User</span>
          </button>
        </div>
      </div>

      {/* ========================================================
          3. USER DATA TABLE WITH APPROVE / REJECT / ACTIONS
         ======================================================== */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/75 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Municipal User</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Department & Emp ID</th>
                <th className="py-3.5 px-4">Approval Status</th>
                <th className="py-3.5 px-4">Active</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 font-medium">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-brand-500" />
                    Loading municipal registry accounts...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 font-medium">
                    <Users className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    No registered municipal users found for this view.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const currentStatus = u.approval_status || u.status || 'pending';
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                      {/* User info */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-xl font-black text-xs flex items-center justify-center flex-shrink-0 ${
                            u.role === 'admin' 
                              ? 'bg-purple-100 text-purple-700' 
                              : u.role === 'officer' 
                              ? 'bg-blue-100 text-blue-700' 
                              : 'bg-teal-100 text-teal-700'
                          }`}>
                            {u.full_name?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 leading-snug">{u.full_name}</div>
                            <div className="text-[11px] text-slate-400 font-medium">{u.email}</div>
                          </div>
                        </div>
                      </td>

                      {/* Role badge */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          u.role === 'admin'
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : u.role === 'officer'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-teal-50 text-teal-700 border border-teal-200'
                        }`}>
                          {u.role === 'admin' && <ShieldCheck className="w-3 h-3" />}
                          {u.role === 'officer' && <ShieldCheck className="w-3 h-3" />}
                          {u.role === 'driver' && <Truck className="w-3 h-3" />}
                          <span className="capitalize">{u.role === 'admin' ? 'Administrator' : u.role === 'officer' ? 'Fleet Officer' : 'Vehicle Driver'}</span>
                        </span>
                      </td>

                      {/* Department & Employee ID */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-700 flex items-center gap-1.5">
                          <Building className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span className="truncate max-w-[180px]">{u.department || 'Solid Waste Fleet'}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1 mt-0.5">
                          <Briefcase className="w-3 h-3" />
                          <span>{u.employee_id || 'AMC-STAFF'}</span>
                        </div>
                      </td>

                      {/* Approval Status badge */}
                      <td className="py-3.5 px-4">
                        <div>
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wider ${
                            currentStatus === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : currentStatus === 'pending'
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'bg-rose-100 text-rose-800'
                          }`}>
                            {currentStatus === 'approved' && <Check className="w-3 h-3" />}
                            {currentStatus === 'pending' && <Clock className="w-3 h-3 text-amber-700 animate-pulse" />}
                            {currentStatus === 'rejected' && <X className="w-3 h-3" />}
                            <span>{currentStatus}</span>
                          </span>

                          {/* Rejection reason teaser if rejected */}
                          {currentStatus === 'rejected' && u.rejection_reason && (
                            <p className="text-[10px] text-rose-600 font-medium mt-1 truncate max-w-[200px]" title={u.rejection_reason}>
                              Reason: {u.rejection_reason}
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Active toggle */}
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => handleToggleActive(u.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold transition-colors ${
                            u.is_active
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                          }`}
                          title={u.is_active ? 'Click to deactivate' : 'Click to activate'}
                        >
                          <Power className="w-3 h-3" />
                          <span>{u.is_active ? 'Active' : 'Disabled'}</span>
                        </button>
                      </td>

                      {/* Actions Column */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* 1-Click Approve for pending users */}
                          {currentStatus === 'pending' && (
                            <>
                              <button
                                onClick={() => handleApprove(u.id)}
                                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 transition-colors shadow-sm"
                                title="Approve registration request"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Approve</span>
                              </button>
                              <button
                                onClick={() => {
                                  setRejectingUser(u);
                                  setRejectionReasonInput('Incomplete municipal documentation.');
                                }}
                                className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1 transition-colors shadow-sm"
                                title="Reject registration request"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Reject</span>
                              </button>
                            </>
                          )}

                          {/* View Details */}
                          <button
                            onClick={() => setViewingUser(u)}
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors"
                            title="View full user profile & audit log"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit Details & Role */}
                          <button
                            onClick={() => setEditingUser(u)}
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors"
                            title="Edit user details and change role"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {/* Safe Delete (Protects Root Admin) */}
                          {u.role !== 'admin' && (
                            <button
                              onClick={() => setDeletingUser(u)}
                              className="p-1.5 rounded-lg border border-slate-200 hover:bg-rose-50 hover:border-rose-300 text-rose-600 transition-colors"
                              title="Remove user account safely"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================
          4. REJECTION REASON MODAL (Prompt Section 4 Rejection)
         ======================================================== */}
      {rejectingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md p-6 animate-in fade-in duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Reject Registration</h3>
                <p className="text-xs text-slate-500">Provide an optional reason for the applicant</p>
              </div>
            </div>

            <form onSubmit={handleRejectSubmit} className="space-y-4">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                <span className="font-bold text-slate-800">{rejectingUser.full_name}</span>
                <span className="text-slate-500 block">{rejectingUser.email} • {rejectingUser.role.toUpperCase()}</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Rejection Reason (Visible to user upon login attempt)
                </label>
                <textarea
                  rows={3}
                  value={rejectionReasonInput}
                  onChange={(e) => setRejectionReasonInput(e.target.value)}
                  placeholder="e.g. Commercial heavy vehicle license verification required."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRejectingUser(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-500/20"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          5. VIEW USER DETAILS MODAL
         ======================================================== */}
      {viewingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in duration-200">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">User Details & Audit</h3>
                <p className="text-xs text-slate-500">Official Municipal Personnel Record</p>
              </div>
              <button 
                onClick={() => setViewingUser(null)}
                className="w-8 h-8 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Full Name</span>
                  <span className="text-sm font-extrabold text-slate-900">{viewingUser.full_name}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Operational Role</span>
                  <span className="text-sm font-extrabold text-brand-600 capitalize">{viewingUser.role}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Official Email</span>
                  <span className="font-semibold text-slate-800">{viewingUser.email}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Contact Phone</span>
                  <span className="font-semibold text-slate-800">{viewingUser.phone || 'N/A'}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Employee ID</span>
                  <span className="font-mono font-bold text-slate-800">{viewingUser.employee_id || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Department</span>
                  <span className="font-semibold text-slate-800">{viewingUser.department || 'N/A'}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px] mb-1">Approval Status</span>
                <span className="font-black capitalize text-slate-900">{viewingUser.approval_status || viewingUser.status}</span>
                {viewingUser.rejection_reason && (
                  <p className="text-rose-600 font-medium mt-1">Rejection Reason: {viewingUser.rejection_reason}</p>
                )}
                {viewingUser.approved_at && (
                  <p className="text-slate-500 mt-1">Approved at: {new Date(viewingUser.approved_at).toLocaleString()}</p>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setViewingUser(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-white font-bold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          6. ADD USER MODAL
         ======================================================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in duration-200">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Provision Municipal Personnel</h3>
                <p className="text-xs text-slate-500">Add an authorized Fleet Officer or Vehicle Driver</p>
              </div>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Operational Role</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAddForm({ ...addForm, role: 'officer' })}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      addForm.role === 'officer'
                        ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-sm'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Fleet Officer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddForm({ ...addForm, role: 'driver' })}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      addForm.role === 'driver'
                        ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-sm'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <Truck className="w-4 h-4" />
                    <span>Vehicle Driver</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh K. Patel"
                  value={addForm.full_name}
                  onChange={(e) => setAddForm({ ...addForm, full_name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Official Municipal Email *</label>
                <input
                  type="email"
                  required
                  placeholder="officer.name@civictrack.amc.gov.in"
                  value={addForm.email}
                  onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Employee ID</label>
                  <input
                    type="text"
                    placeholder="AMC-FLT-204"
                    value={addForm.employee_id}
                    onChange={(e) => setAddForm({ ...addForm, employee_id: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+91 98250 00000"
                    value={addForm.phone}
                    onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Department / Ward Division</label>
                <input
                  type="text"
                  placeholder="Ward 4 – Anand Fleet Operations"
                  value={addForm.department}
                  onChange={(e) => setAddForm({ ...addForm, department: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Initial Password *</label>
                <input
                  type="password"
                  required
                  placeholder="Temporary password (min 6 chars)"
                  value={addForm.password}
                  onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-brand-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/20"
                >
                  Provision Account (Pre-Approved)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          7. EDIT USER & ROLE SWITCHER MODAL
         ======================================================== */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in duration-200">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Edit User Details & Role</h3>
                <p className="text-xs text-slate-500">Change roles between Fleet Officer and Vehicle Driver</p>
              </div>
              <button 
                onClick={() => setEditingUser(null)}
                className="w-8 h-8 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Change Role (Fleet Officer ↔ Vehicle Driver)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingUser({ ...editingUser, role: 'officer' })}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      editingUser.role === 'officer'
                        ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-sm'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Fleet Officer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingUser({ ...editingUser, role: 'driver' })}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      editingUser.role === 'driver'
                        ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-sm'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <Truck className="w-4 h-4" />
                    <span>Vehicle Driver</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editingUser.full_name}
                  onChange={(e) => setEditingUser({ ...editingUser, full_name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Employee ID</label>
                  <input
                    type="text"
                    value={editingUser.employee_id || ''}
                    onChange={(e) => setEditingUser({ ...editingUser, employee_id: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={editingUser.phone || ''}
                    onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
                <input
                  type="text"
                  value={editingUser.department || ''}
                  onChange={(e) => setEditingUser({ ...editingUser, department: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Approval Status</label>
                <select
                  value={editingUser.approval_status || editingUser.status}
                  onChange={(e) => setEditingUser({ ...editingUser, approval_status: e.target.value as any, status: e.target.value as any })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-brand-500"
                >
                  <option value="approved">Approved</option>
                  <option value="pending">Pending</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="block text-xs font-bold text-slate-800">Account Active State</span>
                  <span className="text-[11px] text-slate-400">Deactivating immediately revokes access</span>
                </div>
                <input
                  type="checkbox"
                  checked={editingUser.is_active}
                  onChange={(e) => setEditingUser({ ...editingUser, is_active: e.target.checked })}
                  className="w-4 h-4 text-brand-600 rounded"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/20"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          8. DELETE USER MODAL
         ======================================================== */}
      {deletingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md p-6 text-center animate-in fade-in duration-200">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900">Remove Municipal Account</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Are you sure you want to permanently remove <strong>{deletingUser.full_name}</strong> ({deletingUser.email})? 
              This will safely clear their credentials from the municipal registry.
            </p>

            <div className="mt-6 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setDeletingUser(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteSubmit}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-500/20"
              >
                Yes, Remove User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
