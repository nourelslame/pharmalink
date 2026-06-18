import { useAuthStore } from '../store/authStore';
import { api } from '../lib/api';

export const useAuth = () => {
  const { user, accessToken, isAuthenticated, setAuth, logout: storeLogout } = useAuthStore();

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      console.error('Logout failed:', e);
    } finally {
      storeLogout();
    }
  };

  return {
    user,
    accessToken,
    isAuthenticated,
    setAuth,
    logout,
  };
};
