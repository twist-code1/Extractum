import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiClient } from '../../api/client.ts';

export interface User {
  id: number;
  email: string;
  name?: string;
  picture?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchMe = async () => {
    const { accessToken } = await browser.storage.local.get('accessToken');
    if (!accessToken) {
      setIsLoading(false);
      return;
    }

    try {
      const { data } = await apiClient.get<User>('/auth/me');
      setUser(data);
    } catch {
      await browser.storage.local.remove('accessToken')
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
  void fetchMe();

  const handleStorageChange: Parameters<
    typeof browser.storage.onChanged.addListener
  >[0] = (changes, areaName) => {
    if (areaName !== 'local' || !changes.accessToken) return;

    if (!changes.accessToken.newValue) {
      setUser(null);
    } else {
      void fetchMe();
    }
  };

  browser.storage.onChanged.addListener(handleStorageChange);

  return () => {
    browser.storage.onChanged.removeListener(handleStorageChange);
  };
}, []);

  const logout = async () => {
    await browser.storage.local.remove('accessToken')
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
