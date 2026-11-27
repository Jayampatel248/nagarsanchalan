import { storage } from '../utils/storage';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export class ApiError extends Error {
  status: number;
  data: any;

  constructor(message: string, status: number, data?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = storage.getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      // Clear token only if on unauthenticated API response and not in demo mode
      console.warn(`[CivicTrack API] 401 Unauthorized for endpoint: ${endpoint}`);
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const message =
        (data && (data.detail || data.message)) ||
        `HTTP Request failed with status ${response.status}`;
      throw new ApiError(message, response.status, data);
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    // Network error (backend not running)
    throw new ApiError(
      'Unable to connect to CivicTrack backend server. Please check if FastAPI is running on port 8000.',
      0,
      error
    );
  }
}

