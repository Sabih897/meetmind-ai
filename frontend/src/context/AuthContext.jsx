import { createContext, useEffect, useState, useCallback } from 'react';
import * as authService from '../services/authService';
import { setAccessToken, setOnTokenRefreshed } from '../services/api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Whenever api.js silently refreshes the token in the background
  // (e.g. after a 401 on some unrelated request), keep user state in sync.
  useEffect(() => {
    setOnTokenRefreshed((refreshedUser) => {
      setUser(refreshedUser);
    });
  }, []);

  // On first load there's no access token in memory yet (page refresh
  // wipes it), so we silently try /auth/refresh using the httpOnly
  // cookie to restore the session without asking the user to log in again.
  useEffect(() => {
    const bootstrapSession = async () => {
      try {
        const { data } = await authService.refresh();
        setAccessToken(data.data.accessToken);
        setUser(data.data.user);
      } catch (err) {
        setAccessToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    bootstrapSession();
  }, []);

  const login = useCallback(async (credentials) => {
    const { data } = await authService.login(credentials);
    setAccessToken(data.data.accessToken);
    setUser(data.data.user);
    return data.data.user;
  }, []);

  const signup = useCallback(async (payload) => {
    const { data } = await authService.signup(payload);
    return data.data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const { data } = await authService.getProfile();
    setUser(data.data.user);
    return data.data.user;
  }, []);

  const updateProfile = useCallback(async (payload) => {
    const { data } = await authService.updateProfile(payload);
    setUser(data.data.user);
    return data.data.user;
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    signup,
    logout,
    refreshProfile,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
