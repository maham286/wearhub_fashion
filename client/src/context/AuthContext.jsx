import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

const isValidAdminUser = (userData) =>
  userData?.role === "admin" &&
  typeof userData?.email === "string" &&
  userData.email.trim().toLowerCase().endsWith("@admin.com");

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
      const normalizedEmail = (email || "").trim().toLowerCase();
      if (normalizedEmail.endsWith("@admin.com")) {
        // Admin login sirf @admin.com aur admin role ke sath allow hoga
      }
      const { data } = await api.post("/auth/login.php", {
        email: normalizedEmail,
        password,
      });

      if (normalizedEmail.endsWith("@admin.com") && !isValidAdminUser(data.user)) {
        return {
          ok: false,
          message: "Admin login sirf authorized @admin.com account se hoga",
        };
      }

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
      const normalizedEmail = (payload?.email || "").trim().toLowerCase();
      if (normalizedEmail.endsWith("@admin.com")) {
        return {
          ok: false,
          message: "@admin.com se new account register nahi ho sakta",
        };
      }

      const { data } = await api.post("/auth/register.php", {
        ...payload,
        email: normalizedEmail,
      });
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
      .get("/auth/me.php")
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
        isAdmin: isValidAdminUser(user),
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