import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { api } from '@/lib/api-client';

interface User {
  id: string;
  tenantId: string;
  email: string;
  fullName: string;
  functionalRole: string;
  systemRole: string;
  tenant: { id: string; name: string; slug: string };
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;

  login: (email: string, password: string, tenantSlug: string) => Promise<void>;
  logout: () => void;
  refreshAccessToken: () => Promise<void>;
  loadProfile: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      login: async (email, password, tenantSlug) => {
        const res = await api.post('/auth/login', { email, password, tenantSlug });
        const { user, tokens } = res.data.data;
        set({
          user,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          isAuthenticated: true,
        });
      },

      logout: () => {
        set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
      },

      refreshAccessToken: async () => {
        const { refreshToken } = get();
        if (!refreshToken) throw new Error('No refresh token');
        const res = await api.post('/auth/refresh', { refreshToken });
        set({ accessToken: res.data.data.accessToken });
      },

      loadProfile: async () => {
        const res = await api.get('/auth/me');
        set({ user: res.data.data });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
