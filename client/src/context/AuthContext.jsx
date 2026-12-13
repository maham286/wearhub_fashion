import { createContext, useContext, useState } from "react";
import {
  clearSession, getSessionUser, loginUser, registerUser, updateUser, changePassword,
} from "../data/store";

const AuthContext = createContext(null);

const isValidAdminUser = (userData) =>
  userData?.role === "admin" &&
  typeof userData?.email === "string" &&
  userData.email.trim().toLowerCase().endsWith("@admin.com");

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSessionUser());

  const login = async (email, password) => {
<<<<<<< HEAD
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
=======
    const res = loginUser(email, password);
    if (res.ok) setUser(res.user);
    return res;
  };

  const register = async (payload) => {
    const res = registerUser(payload);
    if (res.ok) setUser(res.user);
    return res;
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd
  };

  const logout = () => {
    clearSession();
    setUser(null);
  };

  const updateProfile = (patch) => {
    const next = updateUser(user.id, patch);
    setUser(next);
    return next;
  };

<<<<<<< HEAD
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
=======
  const updatePassword = (current, next) => changePassword(user.id, current, next);
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
<<<<<<< HEAD
        isAdmin: isValidAdminUser(user),
        login,
        register,
        logout,
=======
        isAdmin: user?.role === "admin",
        login, register, logout, updateProfile, updatePassword,
>>>>>>> de304b0a314b2a2ca17ba68a48b90e166df010dd
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
