import { createContext, useContext, useEffect, useState } from 'react';
import api, { getToken, setToken, removeToken } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  useEffect(() => {
    if (!getToken()) return;

    api
      .get('/auth/me')
      .then((res) => setUser(res.data))
      .catch(() => removeToken())
      .finally(() => setLoading(false));
  }, []);
  
  const saveSession = (data) => {
    if (data?.token) {
      setToken(data.token);
      setUser(data.user);
    }
  };

  const login = async (contact, password, rememberMe) => {
    const res = await api.post('/auth/login', { contact, password, rememberMe });
    saveSession(res.data);
    return res.data.user;
  };

  const register = async (contact, password) => {
    const res = await api.post('/auth/register', { contact, password });
    return res.data;
  };

  const confirmContact = async (contact, code) => {
    const res = await api.post('/auth/confirm', { contact, code });
    saveSession(res.data);
    return res.data;
  };
  
  const resendCode = async (contact) => {
    await api.post('/auth/resend-code', { contact });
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
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
