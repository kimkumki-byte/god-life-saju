'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import type { User } from '@/types/auth';
import { getCurrentUser, logout as doLogout, deleteAccount as doDeleteAccount } from '@/lib/storage/authStorage';

interface AuthContextType {
  user: User | null;
  setUser: (u: User | null) => void;
  logout: () => void;
  deleteAccount: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  setUser: () => {},
  logout: () => {},
  deleteAccount: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    setUser(getCurrentUser());
  }, []);

  const logout = () => {
    doLogout();
    setUser(null);
  };

  const deleteAccount = () => {
    if (user) {
      doDeleteAccount(user.id);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, logout, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
