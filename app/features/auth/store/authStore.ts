import { create } from 'zustand';
import { secureStorage } from '@/utils/secureStorage';

export interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: {
    id: string;
    email: string;
    name: string;
    picture: string;
  } | null;
  error: string | null;
  token: string | null;

  // Actions
  setUser: (
    user: { id: string; email: string; name: string; picture: string } | null
  ) => void;
  setToken: (token: string | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setAuthenticated: (authenticated: boolean) => void;
  logout: () => void;
  checkAuthStatus: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  isLoading: false,
  user: null,
  error: null,
  token: null,

  setUser: (user) => set({ user }),
  setToken: (token) => set({ token }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  setAuthenticated: (authenticated) => set({ isAuthenticated: authenticated }),

  logout: async () => {
    try {
      await secureStorage.clearAllData();
      set({ isAuthenticated: false, user: null, token: null, error: null });
    } catch (error) {
      console.error('Logout error:', error);
      set({ error: 'Failed to logout' });
    }
  },

  checkAuthStatus: async () => {
    try {
      const token = await secureStorage.getJWTToken();
      if (token) {
        set({ token, isAuthenticated: true });
      } else {
        set({ token: null, isAuthenticated: false });
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      set({ isAuthenticated: false });
    }
  },
}));
