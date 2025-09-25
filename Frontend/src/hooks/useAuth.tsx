import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "@/lib/api";

type User = { id: string; name: string; email: string; profile?: any; isOnboarded?: boolean; profilePicture?: string; onboarding?: any } | null;

type AuthContextValue = {
  user: User;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
  updateProfile: (payload: any) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) {
      setLoading(false);
      return;
    }
    refreshProfile().finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email: string, password: string) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("auth_token", data.token);
    if (data.refresh) localStorage.setItem("auth_refresh", data.refresh);
    // Eagerly hydrate full profile to avoid UI refresh requirement
    await refreshProfile();
  };

  const register = async (name: string, email: string, password: string) => {
    const { data } = await api.post("/auth/register", { name, email, password });
    localStorage.setItem("auth_token", data.token);
    if (data.refresh) localStorage.setItem("auth_refresh", data.refresh);
    // Eagerly hydrate full profile after register
    await refreshProfile();
  };

  const logout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_refresh");
    setUser(null);
  };

  const refreshProfile = async () => {
    try {
      const { data } = await api.get("/auth/profile");
      setUser(data.user);
    } catch {
      logout();
    }
  };

  const updateProfile = async (payload: any) => {
    const { data } = await api.put("/auth/profile", payload);
    setUser(data.user);
  };

  const value = useMemo(() => ({ user, loading, login, register, logout, refreshProfile, updateProfile }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};


