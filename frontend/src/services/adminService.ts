import { request } from './api';
import { User, AdminUserStats, UserStatus, UserRole } from '../types/auth';

// Demo local fallback storage for offline development
const LOCAL_STORAGE_USERS_KEY = 'civictrack_admin_demo_users';

function getDemoUsers(): User[] {
  const stored = localStorage.getItem(LOCAL_STORAGE_USERS_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      // fallback
    }
  }
  const defaults: User[] = [
    {
      id: 1,
      full_name: 'Dr. Rajesh Patel',
      email: 'admin@civictrack.amc.gov.in',
      role: 'admin',
      approval_status: 'approved',
      status: 'approved',
      is_active: true,
      department: 'AMC Central Administration',
      employee_id: 'AMC-ADM-001',
      phone: '+91 98250 11001',
      created_at: new Date(Date.now() - 30 * 86400000).toISOString(),
    },
    {
      id: 2,
      full_name: 'Alisha Nicholls',
      email: 'officer@civictrack.amc.gov.in',
      role: 'officer',
      approval_status: 'approved',
      status: 'approved',
      is_active: true,
      department: 'Ward 4 – Anand Fleet Division',
      employee_id: 'AMC-FLT-102',
      phone: '+91 98251 22002',
      created_at: new Date(Date.now() - 20 * 86400000).toISOString(),
    },
    {
      id: 3,
      full_name: 'Mahesh V. Parmar',
      email: 'driver@civictrack.amc.gov.in',
      role: 'driver',
      approval_status: 'approved',
      status: 'approved',
      is_active: true,
      department: 'Solid Waste Management Fleet',
      employee_id: 'AMC-DRV-304',
      phone: '+91 98252 33003',
      created_at: new Date(Date.now() - 15 * 86400000).toISOString(),
    },
    {
      id: 4,
      full_name: 'Kiritbhai R. Joshi',
      email: 'kirit.joshi@anandmunicipal.org',
      role: 'officer',
      approval_status: 'pending',
      status: 'pending',
      is_active: true,
      department: 'Zone 2 Health & Sanitation',
      employee_id: 'AMC-FLT-108',
      phone: '+91 98253 44004',
      created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      id: 5,
      full_name: 'Suresh K. Solanki',
      email: 'suresh.solanki@anandmunicipal.org',
      role: 'driver',
      approval_status: 'pending',
      status: 'pending',
      is_active: true,
      department: 'Water Supply & Drainage Division',
      employee_id: 'AMC-DRV-312',
      phone: '+91 98254 55005',
      created_at: new Date(Date.now() - 1 * 86400000).toISOString(),
    },
    {
      id: 6,
      full_name: 'Vijay M. Makwana',
      email: 'vijay.makwana@anandmunicipal.org',
      role: 'driver',
      approval_status: 'rejected',
      status: 'rejected',
      rejection_reason: 'Incomplete municipal commercial vehicle driving license verification.',
      is_active: true,
      department: 'Roads & Bridges Fleet',
      employee_id: 'AMC-DRV-320',
      phone: '+91 98255 66006',
      created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    },
  ];
  localStorage.setItem(LOCAL_STORAGE_USERS_KEY, JSON.stringify(defaults));
  return defaults;
}

function saveDemoUsers(users: User[]) {
  localStorage.setItem(LOCAL_STORAGE_USERS_KEY, JSON.stringify(users));
}

export const adminService = {
  /**
   * Fetch aggregate user statistics (total, pending, approved, officers, drivers)
   */
  async getStats(): Promise<AdminUserStats> {
    try {
      const data = await request<any>('/api/v1/admin/stats');
      return {
        total_users: data.total_users ?? 0,
        pending_approvals: data.pending_approvals ?? data.pending_approval ?? 0,
        approved_users: data.approved_users ?? 0,
        rejected_users: data.rejected_users ?? 0,
        active_fleet_officers: data.active_fleet_officers ?? data.fleet_officers ?? 0,
        active_vehicle_drivers: data.active_vehicle_drivers ?? data.vehicle_drivers ?? 0,
        administrators: data.administrators ?? 0,
        active_accounts: data.active_accounts ?? 0,
      };
    } catch {
      // Fallback for offline mode
      const users = getDemoUsers();
      return {
        total_users: users.length,
        pending_approvals: users.filter((u) => u.approval_status === 'pending').length,
        approved_users: users.filter((u) => u.approval_status === 'approved').length,
        rejected_users: users.filter((u) => u.approval_status === 'rejected').length,
        active_fleet_officers: users.filter((u) => u.role === 'officer' && u.is_active).length,
        active_vehicle_drivers: users.filter((u) => u.role === 'driver' && u.is_active).length,
        administrators: users.filter((u) => u.role === 'admin').length,
        active_accounts: users.filter((u) => u.is_active).length,
      };
    }
  },

  /**
   * Fetch user list with optional status/role/search filters
   */
  async getUsers(filters?: { status?: string; role?: string; search?: string }): Promise<User[]> {
    const query = new URLSearchParams();
    if (filters?.status && filters.status !== 'all') query.append('approval_status', filters.status);
    if (filters?.role && filters.role !== 'all') query.append('role', filters.role);
    if (filters?.search) query.append('search', filters.search);

    const url = `/api/v1/admin/users${query.toString() ? `?${query.toString()}` : ''}`;
    try {
      return await request<User[]>(url);
    } catch {
      // Fallback for offline mode
      let users = getDemoUsers();
      if (filters?.status && filters.status !== 'all') {
        users = users.filter((u) => u.approval_status === filters.status || u.status === filters.status);
      }
      if (filters?.role && filters.role !== 'all') {
        users = users.filter((u) => u.role === filters.role);
      }
      if (filters?.search) {
        const q = filters.search.toLowerCase();
        users = users.filter(
          (u) =>
            u.full_name.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            (u.employee_id && u.employee_id.toLowerCase().includes(q)) ||
            (u.department && u.department.toLowerCase().includes(q))
        );
      }
      return users;
    }
  },

  /**
   * Fetch pending registration requests explicitly
   */
  async getPendingRequests(): Promise<User[]> {
    try {
      return await request<User[]>('/api/v1/admin/users/pending');
    } catch {
      return this.getUsers({ status: 'pending' });
    }
  },

  /**
   * Approve a user registration request
   */
  async approveUser(id: number): Promise<User> {
    try {
      return await request<User>(`/api/v1/admin/users/${id}/approve`, {
        method: 'POST',
      });
    } catch {
      return this.updateStatus(id, 'approved');
    }
  },

  /**
   * Reject a user registration request with optional reason
   */
  async rejectUser(id: number, reason?: string): Promise<User> {
    try {
      return await request<User>(`/api/v1/admin/users/${id}/reject`, {
        method: 'POST',
        body: JSON.stringify({ rejection_reason: reason || 'Registration request declined by municipal administrator.' }),
      });
    } catch {
      const users = getDemoUsers();
      const user = users.find((u) => u.id === id);
      if (user) {
        user.approval_status = 'rejected';
        user.status = 'rejected';
        user.rejection_reason = reason || 'Registration request declined by municipal administrator.';
        saveDemoUsers(users);
        return user;
      }
      throw new Error(`User with ID ${id} not found.`);
    }
  },

  /**
   * Directly provision an Officer, Driver, or Admin
   */
  async createUser(data: {
    full_name: string;
    email: string;
    password: string;
    role: UserRole;
    department?: string;
    phone?: string;
    employee_id?: string;
    approval_status?: UserStatus;
  }): Promise<User> {
    try {
      return await request<User>('/api/v1/admin/users', {
        method: 'POST',
        body: JSON.stringify({ ...data, approval_status: data.approval_status || 'approved', is_active: true }),
      });
    } catch {
      const users = getDemoUsers();
      const newUser: User = {
        id: Date.now(),
        full_name: data.full_name,
        email: data.email,
        role: data.role,
        department: data.department || 'Municipal Operations',
        employee_id: data.employee_id || `AMC-${data.role.toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
        phone: data.phone || '+91 98000 00000',
        approval_status: data.approval_status || 'approved',
        status: data.approval_status || 'approved',
        is_active: true,
        created_at: new Date().toISOString(),
      };
      users.unshift(newUser);
      saveDemoUsers(users);
      return newUser;
    }
  },

  /**
   * Edit user details, role (e.g. Officer <-> Driver), department, phone, status
   */
  async updateUser(
    id: number,
    data: Partial<{
      full_name: string;
      email: string;
      role: UserRole;
      department: string;
      phone: string;
      employee_id: string;
      approval_status: UserStatus;
      status: UserStatus;
      rejection_reason: string;
      is_active: boolean;
      password?: string;
    }>
  ): Promise<User> {
    try {
      return await request<User>(`/api/v1/admin/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    } catch {
      const users = getDemoUsers();
      const idx = users.findIndex((u) => u.id === id);
      if (idx !== -1) {
        users[idx] = { ...users[idx], ...data, updated_at: new Date().toISOString() };
        saveDemoUsers(users);
        return users[idx];
      }
      throw new Error(`User with ID ${id} not found.`);
    }
  },

  /**
   * Update status
   */
  async updateStatus(id: number, status: UserStatus, rejectionReason?: string): Promise<User> {
    try {
      return await request<User>(`/api/v1/admin/users/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ approval_status: status, status, rejection_reason: rejectionReason }),
      });
    } catch {
      const users = getDemoUsers();
      const user = users.find((u) => u.id === id);
      if (user) {
        user.approval_status = status;
        user.status = status;
        if (rejectionReason) user.rejection_reason = rejectionReason;
        saveDemoUsers(users);
        return user;
      }
      throw new Error(`User with ID ${id} not found.`);
    }
  },

  /**
   * Toggle Active / Deactivated status
   */
  async toggleActive(id: number): Promise<User> {
    try {
      return await request<User>(`/api/v1/admin/users/${id}/toggle-active`, {
        method: 'PATCH',
      });
    } catch {
      const users = getDemoUsers();
      const user = users.find((u) => u.id === id);
      if (user) {
        user.is_active = !user.is_active;
        saveDemoUsers(users);
        return user;
      }
      throw new Error(`User with ID ${id} not found.`);
    }
  },

  /**
   * Permanently delete user
   */
  async deleteUser(id: number): Promise<{ status: string; message: string }> {
    try {
      return await request<{ status: string; message: string }>(`/api/v1/admin/users/${id}`, {
        method: 'DELETE',
      });
    } catch {
      let users = getDemoUsers();
      users = users.filter((u) => u.id !== id);
      saveDemoUsers(users);
      return { status: 'success', message: 'User removed from municipal records.' };
    }
  },
};
