
import { create } from 'zustand';
import * as authApi from '../api/auth.api';
import {
  getAccessToken,
  getRefreshToken,
  setTokens,
  clearTokens,
} from '../utils/tokenUtils';
import { getApiErrorMessage } from '../utils/apiError';

interface User {
  id: string;
  name: string;
  email: string;
  avatar_url?: string;
  created_at?: string;
}

interface Organization {
  id: string;
  name: string;
  slug: string;
  role: 'admin' | 'member' | 'viewer';
}

interface SessionPayload {
  user: User;
  organization: Organization;
  accessToken: string;
  refreshToken: string;
}

interface AuthState {
  user: User | null;
  organization: Organization | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  loginAction: (credentials: {
    email: string;
    password: string;
  }) => Promise<string | null>;

  signupAction: (data: {
    name: string;
    email: string;
    password: string;
    orgName: string;
  }) => Promise<string | null>;

  logoutAction: () => Promise<void>;
  initAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => {
  const startSession = async (
    request: () => Promise<{ data: { data: SessionPayload } }>,
    fallbackMessage: string
  ): Promise<string | null> => {
    try {
      const { data } = await request();
      const { user, organization, accessToken, refreshToken } = data.data;

      setTokens(accessToken, refreshToken);

      set({
        user,
        organization,
        isAuthenticated: true,
      });

      return null;
    } catch (error) {
      return getApiErrorMessage(error, fallbackMessage);
    }
  };

  return {
    user: null,
    organization: null,
    isAuthenticated: false,
    isLoading: true,

    loginAction: (credentials) =>
      startSession(() => authApi.login(credentials), 'Login failed'),

    signupAction: (signupData) =>
      startSession(() => authApi.signup(signupData), 'Signup failed'),

    logoutAction: async () => {
      try {
        const refreshToken = getRefreshToken();

        if (refreshToken) {
          await authApi.logout({ refreshToken });
        }
      } catch {
        // Local logout should work even if the server is unavailable.
      } finally {
        clearTokens();

        set({
          user: null,
          organization: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    },

    initAuth: async () => {
      const token = getAccessToken();

      if (!token) {
        set({ isLoading: false });
        return;
      }

      try {
        const { data } = await authApi.getMe();
        const { user, organizations } = data.data;

        set({
          user,
          organization: organizations?.[0] ?? null,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch {
        clearTokens();

        set({
          user: null,
          organization: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    },
  };
});
