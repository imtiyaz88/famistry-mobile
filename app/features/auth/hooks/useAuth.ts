import { useAuthStore } from '../store/authStore';

export const useAuth = () => {
  const authStore = useAuthStore((state) => ({
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    user: state.user,
    error: state.error,
    token: state.token,
    setUser: state.setUser,
    setToken: state.setToken,
    setLoading: state.setLoading,
    setError: state.setError,
    setAuthenticated: state.setAuthenticated,
    logout: state.logout,
    checkAuthStatus: state.checkAuthStatus,
  }));

  return authStore;
};
