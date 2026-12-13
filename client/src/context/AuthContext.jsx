import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("wearhub_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);

  const saveSession = (userData, token) => {
    setUser(userData);
    localStorage.setItem("wearhub_user", JSON.stringify(userData));
    if (token) {
      localStorage.setItem("wearhub_token", token);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      saveSession(data.user, data.token);
      return { ok: true, user: data.user };
    } catch (err) {
      return {
        ok: false,
        message: err.response?.data?.message || "Login failed",
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", payload);
      saveSession(data.user, data.token);
      return { ok: true, user: data.user };
    } catch (err) {
      return {
        ok: false,
        message: err.response?.data?.message || "Registration failed",
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("wearhub_user");
    localStorage.removeItem("wearhub_token");
  };

  useEffect(() => {
    const token = localStorage.getItem("wearhub_token");
    if (!token || user) return;

    api
      .get("/auth/me")
      .then(({ data }) => {
        if (data?.user) {
          setUser(data.user);
          localStorage.setItem("wearhub_user", JSON.stringify(data.user));
        }
      })
      .catch(() => logout());
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === "admin",
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);