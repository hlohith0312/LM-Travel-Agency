import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import adminApi from '../utils/adminApi';

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
  const [adminUser, setAdminUser] = useState(null);
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem('lmt_admin_token'));
  const [adminLoading, setAdminLoading] = useState(true);

  const fetchAdminMe = useCallback(async () => {
    try {
      // adminApi automatically attaches lmt_admin_token — no risk of customer token interference
      const res = await adminApi.get('/admin/auth/me');
      setAdminUser(res.data.admin);
      return res.data.admin;
    } catch {
      localStorage.removeItem('lmt_admin_token');
      setAdminToken(null);
      setAdminUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      const saved = localStorage.getItem('lmt_admin_token');
      if (saved) {
        setAdminToken(saved);
        await fetchAdminMe();
      }
      setAdminLoading(false);
    };
    init();
  }, [fetchAdminMe]);

  const adminLogin = async (email, password) => {
    // Login doesn't need auth token, but adminApi will set empty header since no token saved yet
    const res = await adminApi.post('/admin/auth/login', { email, password });
    const { token, admin } = res.data;
    if (!token) throw new Error('Invalid email or password.');
    localStorage.setItem('lmt_admin_token', token);
    setAdminToken(token);
    setAdminUser(admin);
    return admin;
  };

  const adminLogout = () => {
    localStorage.removeItem('lmt_admin_token');
    setAdminToken(null);
    setAdminUser(null);
  };

  const isAdminAuthenticated = !!adminToken && !!adminUser;

  return (
    <AdminAuthContext.Provider value={{
      adminUser, adminToken, adminLoading,
      isAdminAuthenticated, adminLogin, adminLogout,
      refreshAdmin: fetchAdminMe
    }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
};

export default AdminAuthContext;
