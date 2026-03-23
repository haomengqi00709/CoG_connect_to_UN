import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

/**
 * Auth Context
 * Manages authentication state and provides auth methods to the entire app
 * Author: Nishitha Thatha Anil
 */

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Clear authentication data
   */
  const clearAuth = useCallback(() => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  // Listen for session-expired events dispatched by the API client on 401
  useEffect(() => {
    const handleSessionExpired = () => {
      clearAuth();
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        navigate('/login', { state: { sessionExpired: true }, replace: true });
      }
    };
    window.addEventListener('auth:session-expired', handleSessionExpired);
    return () => window.removeEventListener('auth:session-expired', handleSessionExpired);
  }, [clearAuth, navigate]);

  // Check authentication status on mount
  useEffect(() => {
    checkAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Check if user is authenticated on mount.
   * Calls /auth/verify — the API client will silently refresh the access token
   * if it is expired, so no manual JWT decoding is needed here.
   */
  const checkAuth = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem('auth_token');
      const refreshToken = localStorage.getItem('refresh_token');

      // No credentials at all — skip the network round-trip
      if (!token && !refreshToken) {
        setIsAuthenticated(false);
        setUser(null);
        setLoading(false);
        return;
      }

      // verify will trigger a silent refresh + retry if the access token is expired
      const response = await authAPI.verify();

      if (response.success && response.data?.user) {
        setUser(response.data.user);
        setIsAuthenticated(true);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      } else {
        clearAuth();
      }
    } catch {
      clearAuth();
    } finally {
      setLoading(false);
    }
  };

  /**
   * Register new user
   * @param {Object} userData - User registration data (email, username, password, name)
   * @returns {Promise<Object>} - User data and token
   */
  const register = async (userData) => {
    try {
      setError(null);
      const response = await authAPI.register(userData);

      if (response.success && response.data) {
        const { user, accessToken, refreshToken } = response.data;

        localStorage.setItem('auth_token', accessToken);
        localStorage.setItem('refresh_token', refreshToken);
        localStorage.setItem('user', JSON.stringify(user));

        setUser(user);
        setIsAuthenticated(true);

        return { success: true, user };
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (err) {
      const errorMessage = err.message || 'Registration failed. Please try again.';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  /**
   * Login user
   * @param {Object} credentials - Login credentials (email, password)
   * @returns {Promise<Object>} - User data and token
   */
  const login = async (credentials) => {
    try {
      setError(null);
      const response = await authAPI.login(credentials);

      if (response.success && response.data) {
        const { user, accessToken, refreshToken } = response.data;

        localStorage.setItem('auth_token', accessToken);
        localStorage.setItem('refresh_token', refreshToken);
        localStorage.setItem('user', JSON.stringify(user));

        setUser(user);
        setIsAuthenticated(true);

        return { success: true, user };
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (err) {
      const errorMessage = err.message || 'Login failed. Please check your credentials.';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  /**
   * Google OAuth login/register
   * @param {Object} googleData - Google OAuth data (google_id, email, name, avatar_url)
   * @returns {Promise<Object>} - User data and token
   */
  const googleLogin = async (googleData) => {
    try {
      setError(null);
      const response = await authAPI.googleAuth(googleData);

      if (response.success && response.data) {
        const { user, accessToken, refreshToken } = response.data;

        localStorage.setItem('auth_token', accessToken);
        localStorage.setItem('refresh_token', refreshToken);
        localStorage.setItem('user', JSON.stringify(user));

        setUser(user);
        setIsAuthenticated(true);

        return { success: true, user };
      } else {
        throw new Error(response.message || 'Google authentication failed');
      }
    } catch (err) {
      const errorMessage = err.message || 'Google authentication failed. Please try again.';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  /**
   * Logout user — revoke refresh token on server then clear local state
   */
  const logout = async () => {
    try {
      await authAPI.logout();
    } catch {
      // If the revocation call fails (e.g. network error) we still clear locally
    } finally {
      clearAuth();
      navigate('/', { replace: true });
    }
  };

  /**
   * Update user data in context
   * @param {Object} updatedUser - Updated user data
   */
  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    error,
    login,
    register,
    googleLogin,
    logout,
    updateUser,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * useAuth Hook
 * Provides access to auth context
 * @returns {Object} Auth context value
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
