import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('scc_token');
    if (!token) {
      setLoading(false);
      return;
    }

    authApi
      .getMe()
      .then((res) => setStudent(res.data.student))
      .catch(() => {
        localStorage.removeItem('scc_token');
        setStudent(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const saveSession = (token, studentData) => {
    localStorage.setItem('scc_token', token);
    setStudent(studentData);
  };

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    saveSession(res.data.token, res.data.student);
    return res.data.student;
  };

  const register = async (payload) => {
    const res = await authApi.register(payload);
    saveSession(res.data.token, res.data.student);
    return res.data.student;
  };

  const demoLogin = async (college) => {
    const res = await authApi.demoLogin(college ? { college } : {});
    saveSession(res.data.token, res.data.student);
    return res.data.student;
  };

  const logout = () => {
    localStorage.removeItem('scc_token');
    setStudent(null);
  };

  const refreshStudent = (updated) => {
    setStudent(updated);
  };

  return (
    <AuthContext.Provider
      value={{ student, loading, login, register, demoLogin, logout, refreshStudent }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
