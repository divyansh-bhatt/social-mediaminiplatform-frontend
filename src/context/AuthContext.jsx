import React, { createContext, useContext, useState, useEffect } from "react";
import { authAPI } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cs_user"));
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const initUser = async () => {
      try {
        const token = localStorage.getItem("cs_token");
        if (!token) {
          setLoading(false);
          return;
        }

        const { data } = await authAPI.getProfile();
        localStorage.setItem("cs_user", JSON.stringify(data));
        setUser(data);
      } catch (e) {
        console.error("Auth load failed", e);
        logout();
      } finally {
        setLoading(false);
      }
    };

    initUser();
  }, []);

  const login = async (email, password) => {
    const { data } = await authAPI.login({ email, password });
    localStorage.setItem("cs_token", data.token);
    // Fetch profile after login
    const profile = await authAPI.getProfile();
    localStorage.setItem("cs_user", JSON.stringify(profile.data));
    setUser(profile.data);
    return profile.data;
  };

  const register = async (payload) => {
    await authAPI.register(payload);
    return login(payload.email, payload.passwordHash);
  };

  const logout = () => {
    localStorage.removeItem("cs_token");
    localStorage.removeItem("cs_user");
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const { data } = await authAPI.getProfile();
      localStorage.setItem("cs_user", JSON.stringify(data));
      setUser(data);
    } catch {
      logout();
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
