import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI } from '../services/api.service';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadStoredAuth(); }, []);

  const loadStoredAuth = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('parklink_token');
      const storedUser = await AsyncStorage.getItem('parklink_user');
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        // Refresh profile
        const res = await authAPI.getProfile();
        setUser(res.data.user);
        await AsyncStorage.setItem('parklink_user', JSON.stringify(res.data.user));
      }
    } catch (err) {
      console.log('Auth load error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    const { token: newToken, user: newUser } = res.data;
    await AsyncStorage.setItem('parklink_token', newToken);
    await AsyncStorage.setItem('parklink_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    return res.data;
  };

  const register = async (name, email, phone, password) => {
    const res = await authAPI.register({ name, email, phone, password });
    const { token: newToken, user: newUser } = res.data;
    await AsyncStorage.setItem('parklink_token', newToken);
    await AsyncStorage.setItem('parklink_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    return res.data;
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['parklink_token', 'parklink_user']);
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    const res = await authAPI.getProfile();
    setUser(res.data.user);
    await AsyncStorage.setItem('parklink_user', JSON.stringify(res.data.user));
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);