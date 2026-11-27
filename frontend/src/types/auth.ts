export type UserRole = 'admin' | 'officer' | 'driver';
export type UserStatus = 'pending' | 'approved' | 'rejected';

export interface User {
  id: number;
  full_name: string;
  email: string;
  role: UserRole;
  approval_status: UserStatus;
  status: UserStatus;
  is_active: boolean;
  department?: string;
  phone?: string;
  employee_id?: string;
  rejection_reason?: string;
  approved_by?: number;
  approved_at?: string;
  avatar_url?: string;
  created_at: string;
  updated_at?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  full_name: string;
  email: string;
  password: string;
  role: 'officer' | 'driver';
  department?: string;
  phone?: string;
  employee_id?: string;
}

export interface RegisterResponse {
  message: string;
  status: UserStatus;
  approval_status: UserStatus;
  user: User;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface AdminUserStats {
  total_users: number;
  pending_approvals: number;
  approved_users: number;
  rejected_users: number;
  active_fleet_officers: number;
  active_vehicle_drivers: number;
  fleet_officers?: number;
  vehicle_drivers?: number;
  administrators: number;
  active_accounts: number;
}
