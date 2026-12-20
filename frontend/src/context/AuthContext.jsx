import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    // true until the first "who am I?" check finishes, so pages don't flash the login screen
    const [loading, setLoading] = useState(true);

    // 1. On page load, ask the backend if the cookies still belong to a valid session
    useEffect(() => {
        let cancelled = false;

        api.get("/api/auth/me")
            .then((res) => {
                if (!cancelled) setUser(res.data.user);
            })
            .catch(() => {
                if (!cancelled) setUser(null); // not logged in, which is normal
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true; // StrictMode runs effects twice in development
        };
    }, []);

    // 2. axios.js fires this when even the refresh token failed
    useEffect(() => {
        const handleExpired = () => setUser(null);
        window.addEventListener("auth:expired", handleExpired);
        return () => window.removeEventListener("auth:expired", handleExpired);
    }, []);

    const login = useCallback(async (email, password) => {
        const res = await api.post("/api/auth/login", { email, password });
        setUser(res.data.user);
        return res.data.user;
    }, []);

    // Register does NOT log the user in: they must verify their email first
    const register = useCallback(async (userName, email, password) => {
        const res = await api.post("/api/auth/register", { userName, email, password });
        return res.data;
    }, []);

    const logout = useCallback(async () => {
        try {
            await api.post("/api/auth/logout");
        } finally {
            setUser(null); // clear the UI even if the request failed
        }
    }, []);

    const value = useMemo(
        () => ({ user, loading, isAuthenticated: !!user, login, register, logout }),
        [user, loading, login, register, logout]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
    return ctx;
}