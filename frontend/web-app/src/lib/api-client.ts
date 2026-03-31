import {
  ApiResponse,
  UserLoginRequest,
  UserLoginResponse,
  UserRegistrationRequest,
  User,
} from '@securecode/types';

/**
 * API Client configuration
 */
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001';

/**
 * API Error class
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public code: string,
    public status: number,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Get authorization header
 */
function getAuthHeader(): HeadersInit {
  const token = localStorage.getItem('accessToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * Make API request
 */
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${endpoint}`;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
    ...options.headers,
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const data: ApiResponse<T> = await response.json();

    if (!response.ok) {
      throw new ApiError(
        data.error?.message || 'An error occurred',
        data.error?.code || 'UNKNOWN_ERROR',
        response.status,
        data.error?.details
      );
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    // Network error or other issues
    throw new ApiError(
      'Network error. Please check your connection.',
      'NETWORK_ERROR',
      0
    );
  }
}

/**
 * Auth API
 */
export const authApi = {
  /**
   * Register new user
   */
  async register(data: UserRegistrationRequest): Promise<User> {
    const response = await request<User>('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    return response.data!;
  },

  /**
   * Login user
   */
  async login(data: UserLoginRequest): Promise<UserLoginResponse> {
    const response = await request<UserLoginResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    // Store tokens in localStorage
    const loginData = response.data!;
    localStorage.setItem('accessToken', loginData.accessToken);
    localStorage.setItem('refreshToken', loginData.refreshToken);

    return loginData;
  },

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    const refreshToken = localStorage.getItem('refreshToken');

    if (refreshToken) {
      try {
        await request('/api/v1/auth/logout', {
          method: 'POST',
          body: JSON.stringify({ refreshToken }),
        });
      } catch (error) {
        console.error('Logout error:', error);
      }
    }

    // Clear tokens
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  },

  /**
   * Refresh access token
   */
  async refreshToken(): Promise<string> {
    const refreshToken = localStorage.getItem('refreshToken');

    if (!refreshToken) {
      throw new ApiError('No refresh token available', 'NO_REFRESH_TOKEN', 401);
    }

    const response = await request<{ accessToken: string }>('/api/v1/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });

    const newAccessToken = response.data!.accessToken;
    localStorage.setItem('accessToken', newAccessToken);

    return newAccessToken;
  },

  /**
   * Verify current token
   */
  async verifyToken(): Promise<User> {
    const response = await request<{ user: User }>('/api/v1/auth/verify', {
      method: 'GET',
    });

    return response.data!.user;
  },

  /**
   * Request password reset
   */
  async requestPasswordReset(email: string): Promise<void> {
    await request('/api/v1/auth/password-reset', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  /**
   * Reset password with token
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    await request('/api/v1/auth/password-reset/confirm', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    });
  },
};

/**
 * Health check
 */
export async function healthCheck(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.ok;
  } catch {
    return false;
  }
}

// Export all API modules
export { challengeApi } from './api/challenge-api';
export { contentApi } from './api/content-api';
export { gamificationApi } from './api/gamification-api';
export { analyticsApi } from './api/analytics-api';
