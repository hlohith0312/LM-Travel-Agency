import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('lmt_token'));
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async (tkn) => {
    try {
      const res = await api.get('/auth/me', {
        headers: { Authorization: `Bearer ${tkn}` },
      });
      setUser(res.data.user);
    } catch {
      localStorage.removeItem('lmt_token');
      localStorage.removeItem('lmt_user');
      setToken(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      const savedToken = localStorage.getItem('lmt_token');
      if (savedToken) {
        setToken(savedToken);
        await fetchMe(savedToken);
      }
      setLoading(false);
    };
    init();
  }, [fetchMe]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: newToken, user: newUser } = res.data;
    localStorage.setItem('lmt_token', newToken);
    localStorage.setItem('lmt_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    toast.success(`Welcome back, ${newUser.name.split(' ')[0]}! 👋`);
    return newUser;
  };

  const register = async (name, email, phone, password) => {
    const res = await api.post('/auth/register', { name, email, phone, password });
    const { token: newToken, user: newUser } = res.data;
    localStorage.setItem('lmt_token', newToken);
    localStorage.setItem('lmt_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    toast.success(`Welcome to LM Travel Agency, ${newUser.name.split(' ')[0]}! 🎉`);
    return newUser;
  };

  const logout = () => {
    localStorage.removeItem('lmt_token');
    localStorage.removeItem('lmt_user');
    setToken(null);
    setUser(null);
    toast.success('Logged out successfully');
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('lmt_user', JSON.stringify(updatedUser));
  };

  const isAdmin = user?.role === 'admin';
  const isAuthenticated = !!token && !!user;

  return (
    <AuthContext.Provider value={{
      user, token, loading, isAuthenticated, isAdmin,
      login, register, logout, updateUser, fetchMe: () => fetchMe(token),
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export default AuthContext;
