import { request, ApiError } from './api';
import { LoginCredentials, TokenResponse, User, RegisterData, RegisterResponse } from '../types/auth';
import { storage } from '../utils/storage';

export const authService = {
  /**
   * Real backend login endpoint: POST /api/v1/auth/login
   */
  async login(credentials: LoginCredentials): Promise<TokenResponse> {
    try {
      const response = await request<TokenResponse>('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });

      storage.setToken(response.access_token);
      storage.setUser(response.user);
      return response;
    } catch (err: any) {
      if (err instanceof ApiError && err.status === 0) {
        throw new Error(
          'Backend is offline or Python/PostgreSQL is pending setup. If testing the frontend interface, you may use the "Offline Demo Mode" toggle below.'
        );
      }
      throw err;
    }
  },

  /**
   * Real backend register endpoint: POST /api/v1/auth/register
   * Creates user with status 'pending' waiting for admin approval.
   * Does NOT return JWT token.
   */
  async register(data: RegisterData): Promise<RegisterResponse> {
    try {
      return await request<RegisterResponse>('/api/v1/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    } catch (err: any) {
      if (err instanceof ApiError && err.status === 0) {
        // Fallback for offline mode
        const demoUser: User = {
          id: Date.now(),
          full_name: data.full_name,
          email: data.email,
          role: data.role,
          approval_status: 'pending',
          status: 'pending',
          is_active: true,
          department: data.department || (data.role === 'officer' ? 'Ward Fleet Operations' : 'Solid Waste Management Fleet'),
          phone: data.phone,
          employee_id: data.employee_id,
          created_at: new Date().toISOString(),
        };
        return {
          message: 'Registration successful. Your account is waiting for Admin approval.',
          status: 'pending',
          approval_status: 'pending',
          user: demoUser,
        };
      }
      throw err;
    }
  },

  /**
   * Real current user endpoint: GET /api/v1/auth/me
   */
  async getCurrentUser(): Promise<User> {
    const user = await request<User>('/api/v1/auth/me', {
      method: 'GET',
    });
    storage.setUser(user);
    return user;
  },

  /**
   * Health endpoint: GET /api/health
   */
  async checkHealth(): Promise<{ status: string; service: string }> {
    return request<{ status: string; service: string }>('/api/health');
  },

  /**
   * Real backend login or offline demonstration fallback
   */
  async loginWithRole(role: 'admin' | 'officer' | 'driver1' | 'driver2'): Promise<TokenResponse> {
    const creds: Record<string, { email: string; pass: string }> = {
      admin: { email: 'admin@civictrack.amc.gov.in', pass: 'Admin@AMC2026!' },
      officer: { email: 'officer@civictrack.amc.gov.in', pass: 'CivicTrack@2026' },
      driver1: { email: 'driver@civictrack.amc.gov.in', pass: 'Driver@2026' },
      driver2: { email: 'driver.mahesh@amc.gov.in', pass: 'Driver@2026' },
    };

    const target = creds[role] || creds.admin;
    return await this.login({ email: target.email, password: target.pass });
  },

  /**
   * Frontend-only offline fallback session for development inspection
   */
  loginDemo(role: 'admin' | 'officer' | 'driver'): TokenResponse {
    const demoUsers: Record<string, User> = {
      admin: {
        id: 1,
        full_name: 'Dr. Rajesh Patel (Municipal Commissioner)',
        email: 'admin@civictrack.amc.gov.in',
        role: 'admin',
        approval_status: 'approved',
        status: 'approved',
        is_active: true,
        department: 'AMC Central Administration',
        employee_id: 'AMC-ADM-001',
        phone: '+91 98250 11001',
        created_at: new Date().toISOString(),
      },
      officer: {
        id: 2,
        full_name: 'Alisha Nicholls (Fleet Operations Officer)',
        email: 'officer@civictrack.amc.gov.in',
        role: 'officer',
        approval_status: 'approved',
        status: 'approved',
        is_active: true,
        department: 'Ward 4 – Anand Fleet Division',
        employee_id: 'AMC-FLT-102',
        phone: '+91 98251 22002',
        created_at: new Date().toISOString(),
      },
      driver: {
        id: 3,
        full_name: 'Mahesh V. Parmar (Senior Driver)',
        email: 'driver@civictrack.amc.gov.in',
        role: 'driver',
        approval_status: 'approved',
        status: 'approved',
        is_active: true,
        department: 'Solid Waste Management Fleet',
        employee_id: 'AMC-DRV-304',
        phone: '+91 98252 33003',
        created_at: new Date().toISOString(),
      },
    };

    const user = demoUsers[role] || demoUsers.officer;
    const response: TokenResponse = {
      access_token: `demo-jwt-token-${role}-${Date.now()}`,
      token_type: 'bearer',
      user,
    };

    storage.setToken(response.access_token);
    storage.setUser(response.user);
    return response;
  },

  logout(): void {
    storage.clear();
  },
};
