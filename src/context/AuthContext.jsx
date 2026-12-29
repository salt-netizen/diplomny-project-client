import { createContext, useContext, useEffect, useState } from 'react';
import api, { getToken, setToken, removeToken } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }

    api
      .get('/auth/me')
      .then((res) => setUser(res.data))
      .catch(() => {
        removeToken();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      removeToken();
      setUser(null);
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);

    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, []);

  const saveSession = (data) => {
    if (data?.token) {
      setToken(data.token);
      setUser(data.user);
    }
  };

  const login = async (email, password) => {
    const res = await api.post('/auth/login', {
      email: email.trim().toLowerCase(),
      password,
    });

    saveSession(res.data);
    return res.data.user;
  };

  const register = async ({ email, password, accountType }) => {
    const res = await api.post('/auth/register', {
      email: email.trim().toLowerCase(),
      password,
      accountType,
    });

    return res.data;
  };

  const confirmContact = async (contact, code) => {
    const res = await api.post('/auth/verify-email', {
      email: contact.trim().toLowerCase(),
      code,
    });

    return res.data;
  };

  const resendCode = async (contact) => {
    const res = await api.post('/auth/resend-verification', {
      email: contact.trim().toLowerCase(),
    });

    return res.data;
  };

  const forgotPassword = async (email) => {
    const res = await api.post('/auth/forgot-password', {
      email: email.trim().toLowerCase(),
    });

    return res.data;
  };

  const resetPassword = async (email, code, newPassword) => {
    const res = await api.post('/auth/reset-password', {
      email: email.trim().toLowerCase(),
      code,
      newPassword,
    });

    return res.data;
  };

  const updateUser = (patch) => {
    setUser((current) => (current ? { ...current, ...patch } : current));
  };

  const refreshUser = async () => {
    const res = await api.get('/auth/me', {
      skipAuthLogout: true,
    });

    setUser(res.data);
    return res.data;
  };

  const logout = () => {
    removeToken();
    setUser(null);
  };

  const value = {
    user,
    loading,
    isAuth: Boolean(user),
    login,
    register,
    confirmContact,
    resendCode,
    forgotPassword,
    resetPassword,
    updateUser,
    refreshUser,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}