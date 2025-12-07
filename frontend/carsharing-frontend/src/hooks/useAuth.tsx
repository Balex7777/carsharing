import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from '../types/auth';
import { getMe, logout as apiLogout } from '../api/authApi';
import { getAccessToken, clearAccessToken } from '../api/httpClient';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      setLoading(false);
      return;
    }

    getMe()
      .then((u) => {
        setUserState(u);
      })
      .catch(() => {
        clearAccessToken();
        setUserState(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const setUser = (u: User | null) => {
    setUserState(u);
  };

  const logout = () => {
    apiLogout();
    setUserState(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
};
