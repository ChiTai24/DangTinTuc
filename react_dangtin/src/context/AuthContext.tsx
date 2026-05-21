import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import * as api from '../utils/api';
import { setToken, setRefreshToken, removeToken, removeRefreshToken, getToken } from '../utils/storage';
import { User } from '../types';

interface AuthContextType {
  currentUser: User | null;
  isAuthenticated: boolean;
  isAuthChecked: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  register: (username: string, password: string, email: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => Promise<boolean>;
  applyForVerification: (requestText: string) => Promise<boolean>;
  fetchProfile: () => Promise<void>;
  setIsAuthenticated: (val: boolean) => void;
  setCurrentUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAuthChecked, setIsAuthChecked] = useState<boolean>(false);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await api.getProfile();
      // Axios response logic: res.data is the JSON from server
      const data = res.data; 
      if (data && data.success && data.data) {
          // New format: { success: true, data: { user, posts, stats } }
          setCurrentUser(data.data.user || data.data);
      } else if (data && (data.user || data.data)) {
          setCurrentUser(data.user || data.data);
      }
    } catch (err) {
      console.error("[AuthContext] Lỗi fetchProfile:", err);
    }
  }, []);

  const checkToken = useCallback(async () => {
    const token = getToken();
    if (token) {
      setIsAuthenticated(true);
      await fetchProfile();
    }
    setIsAuthChecked(true);
  }, [fetchProfile]);

  useEffect(() => {
    checkToken();
  }, [checkToken]);

  const login = useCallback(async (username: string, password: string) => {
    try {
      const res = await api.login({ username, password });
      const data = res.data;
      if (data && data.success) {
        setToken(data.token);
        setRefreshToken(data.refreshToken);
        setCurrentUser(data.data);
        setIsAuthenticated(true);
        return true;
      }
      return false;
    } catch (err) {
      console.error("[AuthContext] Lỗi login:", err);
      return false;
    }
  }, []);

  const register = useCallback(async (username: string, password: string, email: string) => {
    try {
      const res = await api.register({ username, password, email });
      const data = res.data;
      if (data && data.success) {
        setToken(data.token);
        setRefreshToken(data.refreshToken);
        setCurrentUser(data.data);
        setIsAuthenticated(true);
        return true;
      }
      return false;
    } catch (err) {
      console.error("[AuthContext] Lỗi register:", err);
      return false;
    }
  }, []);

  const logout = useCallback(() => {
    removeToken();
    removeRefreshToken();
    setCurrentUser(null);
    setIsAuthenticated(false);
  }, []);

  const updateUser = useCallback(async (userData: Partial<User>) => {
    if (!currentUser) return false;
    try {
      const res = await api.updateUser(currentUser._id, userData);
      const data = res.data;
      setCurrentUser(data.data || data.user || data);
      return true;
    } catch (err) {
      console.error("[AuthContext] Lỗi updateUser:", err);
      return false;
    }
  }, [currentUser]);

  const applyForVerification = useCallback(async (requestText: string) => {
    try {
       await api.requestVerification({ requestText });
       await fetchProfile();
       return true;
    } catch (err) {
      console.error("[AuthContext] Lỗi applyForVerification:", err);
      return false;
    }
  }, [fetchProfile]);

  const value = useMemo(() => ({
    currentUser,
    isAuthenticated,
    isAuthChecked,
    login,
    register,
    logout,
    updateUser,
    applyForVerification,
    fetchProfile,
    setIsAuthenticated,
    setCurrentUser
  }), [currentUser, isAuthenticated, isAuthChecked, login, register, logout, updateUser, applyForVerification, fetchProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
