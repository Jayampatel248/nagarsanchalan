import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, LoginCredentials, UserRole, RegisterData, RegisterResponse } from '../types/auth';
import { authService } from '../services/authService';
import { storage } from '../utils/storage';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<User>;
  register: (data: RegisterData) => Promise<RegisterResponse>;
  loginDemo: (role: UserRole) => void;
  loginRoleReal: (role: 'admin' | 'officer' | 'driver1' | 'driver2') => Promise<User>;
  logout: () => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => storage.getUser<User>());
  const [token, setToken] = useState<string | null>(() => storage.getToken());
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Validate session on initial boot if token exists
    const initAuth = async () => {
      // Check URL parameters for direct single-click auto-login link: e.g. ?auto=admin or ?auto=officer
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const autoRole = urlParams.get('auto');
        if (autoRole === 'admin' || autoRole === 'officer' || autoRole === 'driver1' || autoRole === 'driver2') {
          const res = await authService.loginWithRole(autoRole);
          setUser(res.user);
          setToken(res.access_token);
          // Clean up the URL query parameter so it doesn't re-trigger
          window.history.replaceState({}, document.title, window.location.pathname);
          setIsLoading(false);
          return;
        }
      } catch (e) {
        console.warn('Auto link login error:', e);
      }

      const storedToken = storage.getToken();
      if (storedToken) {
        try {
          if (!storedToken.startsWith('demo-jwt-token')) {
            const currentUser = await authService.getCurrentUser();
            setUser(currentUser);
          }
        } catch (err) {
          console.warn('Session verification failed, resetting token', err);
          storage.clear();
          setUser(null);
          setToken(null);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (credentials: LoginCredentials): Promise<User> => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await authService.login(credentials);
      setUser(res.user);
      setToken(res.access_token);
      return res.user;
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterData): Promise<RegisterResponse> => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await authService.register(data);
      // Notice: Do NOT set user or token, because status is pending approval!
      return res;
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please check your details.');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const loginDemo = (role: UserRole) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = authService.loginDemo(role);
      setUser(res.user);
      setToken(res.access_token);
    } finally {
      setIsLoading(false);
    }
  };

  const loginRoleReal = async (role: 'admin' | 'officer' | 'driver1' | 'driver2'): Promise<User> => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await authService.loginWithRole(role);
      setUser(res.user);
      setToken(res.access_token);
      return res.user;
    } catch (err: any) {
      console.warn('Backend real role login failed, falling back to demo session:', err);
      const fallbackRole: UserRole = role === 'admin' ? 'admin' : (role === 'officer' ? 'officer' : 'driver');
      const res = authService.loginDemo(fallbackRole);
      setUser(res.user);
      setToken(res.access_token);
      return res.user;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setToken(null);
    setError(null);
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        error,
        login,
        register,
        loginDemo,
        loginRoleReal,
        logout,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
