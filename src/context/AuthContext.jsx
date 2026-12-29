import { jsx } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useState } from "react";
import { api, extractErrorMessage, setAuthToken } from "../lib/api";
const AuthContext = createContext(void 0);
function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const applySession = useCallback((nextUser, nextToken) => {
    setAuthToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);
  const login = useCallback(
    async (email, password) => {
      try {
        const res = await api.post("/auth/login", {
          email,
          password
        });
        applySession(res.data.user, res.data.token);
        return res.data.user;
      } catch (err) {
        throw new Error(extractErrorMessage(err, "Invalid email address or password."));
      }
    },
    [applySession]
  );
  const register = useCallback(
    async (payload) => {
      try {
        const res = await api.post("/auth/register", payload);
        applySession(res.data.user, res.data.token);
        return res.data.user;
      } catch (err) {
        throw new Error(extractErrorMessage(err, "Unable to create your account."));
      }
    },
    [applySession]
  );
  const setupAdmin = useCallback(
    async (payload) => {
      try {
        const res = await api.post("/auth/setup-admin", payload);
        applySession(res.data.user, res.data.token);
        return res.data.user;
      } catch (err) {
        throw new Error(extractErrorMessage(err, "Unable to configure administrator account."));
      }
    },
    [applySession]
  );
  const updateProfile = useCallback(
    async (payload) => {
      try {
        const res = await api.put("/auth/profile", payload);
        setUser(res.data.user);
        return res.data.user;
      } catch (err) {
        throw new Error(extractErrorMessage(err, "Unable to update your profile."));
      }
    },
    []
  );
  const refreshUser = useCallback(async () => {
    if (!token) return;
    try {
      const res = await api.get("/auth/me");
      setUser(res.data.user);
    } catch {
      setAuthToken(null);
      setToken(null);
      setUser(null);
    }
  }, [token]);
  const logout = useCallback(() => {
    setAuthToken(null);
    setToken(null);
    setUser(null);
  }, []);
  return /* @__PURE__ */ jsx(
    AuthContext.Provider,
    {
      value: {
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isAdmin: user?.role === "admin",
        login,
        register,
        setupAdmin,
        updateProfile,
        refreshUser,
        logout
      },
      children
    }
  );
}
function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
export {
  AuthProvider,
  useAuth
};
