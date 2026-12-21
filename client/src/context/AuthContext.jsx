import { createContext, useContext, useState } from "react";
import {
  clearSession, getSessionUser, loginUser, registerUser, updateUser, changePassword,
} from "../data/store";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSessionUser());

  const login = async (email, password) => {
    const res = loginUser(email, password);
    if (res.ok) setUser(res.user);
    return res;
  };

  const register = async (payload) => {
    const res = registerUser(payload);
    if (res.ok) setUser(res.user);
    return res;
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

  const updatePassword = (current, next) => changePassword(user.id, current, next);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === "admin",
        login, register, logout, updateProfile, updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
