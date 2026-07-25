import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const API_URL = import.meta.env.VITE_API_URL;

const safeJson = async (res) => {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [credits, setCredits] = useState(0);
  const [plan, setPlan] = useState(null);

  const fetchCredits = async (overrideToken) => {
    const t = overrideToken ?? localStorage.getItem("token");
    if (!t) return;
    try {
      const res = await fetch(`${API_URL}/user/credits`, {
        headers: { Authorization: `Bearer ${t}` },
      });
      if (!res.ok) return;
      const data = await safeJson(res);
      if (data) {
        setCredits(data.credits ?? data.credit ?? 0);
        setPlan(data.plan ?? data.planName ?? null);
      }
    } catch {
      // silently ignore network errors for credits refresh
    }
  };

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      setIsSignedIn(true);
      fetchCredits(storedToken);
    }
    setIsLoaded(true);
  }, []);

  const login = async (email, password) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await safeJson(res);

    if (!res.ok) {
      throw new Error(data?.message || `Login failed (${res.status})`);
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    setIsSignedIn(true);
    await fetchCredits(data.token);
  };

  const register = async (name, email, password) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await safeJson(res);

    if (!res.ok) {
      throw new Error(data?.message || `Registration failed (${res.status})`);
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    setIsSignedIn(true);
    await fetchCredits(data.token);
  };

  const updateProfile = async (updates) => {
    const storedToken = localStorage.getItem("token");
    const res = await fetch(`${API_URL}/users/me`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${storedToken}`,
      },
      body: JSON.stringify(updates),
    });

    const data = await safeJson(res);

    if (!res.ok) {
      throw new Error(data?.message || `Update failed (${res.status})`);
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
    setCredits(0);
    setPlan(null);
    setIsSignedIn(false);
  };

  const value = {
    isSignedIn,
    isLoaded,
    user,
    token,
    credits,
    plan,
    login,
    register,
    logout,
    updateProfile,
    fetchCredits,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
