import { createContext, useState } from 'react';

// 1. Pure Context
export const AuthContext = createContext();

// 2. Pure Provider (Sirf user aur token state hold karega)
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('userInfo');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('token') || null);

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, setUser, token, setToken, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};
