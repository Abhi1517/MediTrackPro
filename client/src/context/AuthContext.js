import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /* =========================================
     LOAD USER ON APP START
  ========================================= */
  useEffect(() => {
    const token = localStorage.getItem('accessToken');

    if (token) {
      loadUser();
    } else {
      setLoading(false);
    }
  }, []);

  /* =========================================
     LOAD USER
  ========================================= */
  const loadUser = async () => {
    try {
      const res = await api.get('auth/me');
      setUser(res.data);
    } catch (error) {
      console.error('Load user error:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  /* =========================================
     LOGIN
  ========================================= */
  const login = async (email, password) => {
    try {
      const res = await api.post('auth/login', { email, password });

      const { accessToken, refreshToken, user } = res.data;

      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      setUser(user);

      return { success: true };

    } catch (error) {
      console.error('Login error:', error);

      return {
        success: false,
        message: error.response?.data?.message || 'Login failed'
      };
    }
  };

  /* =========================================
     REGISTER
  ========================================= */
  const register = async (userData) => {
    try {
      const res = await api.post('auth/register', userData);

      const { accessToken, refreshToken, user } = res.data;

      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      setUser(user);

      return { success: true };

    } catch (error) {
      console.error('Registration error:', error);

      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed'
      };
    }
  };

  /* =========================================
     LOGOUT
  ========================================= */
  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    loadUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};