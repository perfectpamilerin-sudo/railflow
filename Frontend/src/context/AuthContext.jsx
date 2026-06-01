import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api/client.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const logoutTimerRef = null;

  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem("railflow_token");
      if (token) {
        try {
          const u = await api.me();
          setUser(u);
        } catch (e) {
          localStorage.removeItem("railflow_token");
          setUser(null);
        }
      }
      setLoading(false);
    };
    init();
  }, []);

  // listen for unauthorized events (emitted by api client on 401)
  useEffect(() => {
    const handleUnauthorized = () => {
      api.logout();
      setUser(null);
    };
    window.addEventListener("railflow:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("railflow:unauthorized", handleUnauthorized);
  }, []);

  // set timer to auto-logout when token expires (if token present)
  useEffect(() => {
    const token = localStorage.getItem("railflow_token");
    if (!token) return;
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return;
      const payload = JSON.parse(atob(parts[1]));
      if (payload && payload.exp) {
        const expiresAt = payload.exp * 1000;
        const ms = expiresAt - Date.now() - 1000;
        if (ms > 0) {
          const id = setTimeout(() => {
            api.logout();
            setUser(null);
          }, ms);
          return () => clearTimeout(id);
        }
      }
    } catch (e) {
      // ignore
    }
    return undefined;
  }, []);

  const login = async (credentials) => {
    const data = await api.login(credentials);
    const me = await api.me();
    setUser(me);
    return data;
  };

  const signup = async (payload) => {
    const data = await api.signup(payload);
    const me = await api.me();
    setUser(me);
    return data;
  };

  const logout = () => {
    api.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

export default AuthContext;
