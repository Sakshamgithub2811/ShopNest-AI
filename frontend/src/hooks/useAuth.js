import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  // Standalone logout helper function jo state aur localStorage dono clear karega
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userInfo');
    context.setUser(null);
    context.setToken(null);
  };

  return {
    ...context,
    logout,
  };
};
