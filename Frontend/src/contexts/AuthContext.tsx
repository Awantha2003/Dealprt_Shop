'use client';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { setToken, getToken, UNAUTHORIZED_EVENT } from '../lib/apiClient';
import { USER_STORAGE_KEY } from '../lib/config';
import { authService } from '../services/auth.service';
import type { LoginInput, User } from '../types';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isInitialising: boolean;
  login: (input: LoginInput) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredUser(): User | null {
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) as User : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: {children: React.ReactNode;}) {
  const [user, setUser] = useState<User | null>(null);
  const [isInitialising, setIsInitialising] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setIsInitialising(false);
      return;
    }

    const stored = readStoredUser();
    if (stored) setUser(stored);

    authService.me()
      .then((currentUser) => {
        setUser(currentUser);
        window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
      })
      .catch(() => {
        setToken(null);
        window.localStorage.removeItem(USER_STORAGE_KEY);
        setUser(null);
      })
      .finally(() => setIsInitialising(false));
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    try {
      window.localStorage.removeItem(USER_STORAGE_KEY);
    } catch {

      /* ignore */}
    setUser(null);
  }, []);

  useEffect(() => {
    const onUnauthorized = () => logout();
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [logout]);

  const login = useCallback(async (input: LoginInput) => {
    const response = await authService.login(input);
    setToken(response.accessToken);
    try {
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.user));
    } catch {

      /* ignore */}
    setUser(response.user);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isAuthenticated: Boolean(user), isInitialising, login, logout }),
    [user, isInitialising, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
