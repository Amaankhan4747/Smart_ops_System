import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("smartops_token")));

  useEffect(() => {
    if (!localStorage.getItem("smartops_token")) return;
    api
      .me()
      .then(({ user: profile }) => setUser(profile))
      .catch(() => localStorage.removeItem("smartops_token"))
      .finally(() => setLoading(false));
  }, []);

  async function login(payload) {
    const data = await api.login(payload);
    localStorage.setItem("smartops_token", data.token);
    setUser(data.user);
  }

  async function signup(payload) {
    const data = await api.signup(payload);
    localStorage.setItem("smartops_token", data.token);
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem("smartops_token");
    setUser(null);
  }

  const value = useMemo(() => ({ user, loading, login, signup, logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
