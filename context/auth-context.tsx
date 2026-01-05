"use client";

import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { API_BASE_URL, AUTH_STORAGE_KEYS } from "@/lib/config";
import { apiClient } from "@/lib/api/client";
import type { AuthTokens } from "@/types/auth";
import { getJwtExpiry } from "@/lib/utils/jwt";
import { UserRole } from "@/lib/rbac/types";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

interface LoginResult {
  success: boolean;
  error?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const SESSION_EXPIRED_MESSAGE = "Session expired. Please sign in again.";
const REFRESH_THRESHOLD_MS = 60_000;

const computeExpiresAt = (token: AuthTokens): number | undefined => {
  if (token.expiresAt) return token.expiresAt;
  if (token.expiresIn) {
    return Date.now() + token.expiresIn * 1000;
  }
  const decoded = getJwtExpiry(token.accessToken);
  return decoded ?? undefined;
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [tokens, setTokens] = useState<AuthTokens | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const persistAuth = useCallback((nextUser: AuthUser | null, nextTokens: AuthTokens | null) => {
    if (nextUser && nextTokens) {
      localStorage.setItem(AUTH_STORAGE_KEYS.user, JSON.stringify(nextUser));
      localStorage.setItem(
        AUTH_STORAGE_KEYS.tokens,
        JSON.stringify({ ...nextTokens, expiresAt: computeExpiresAt(nextTokens) })
      );
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEYS.user);
      localStorage.removeItem(AUTH_STORAGE_KEYS.tokens);
    }
  }, []);

  useEffect(() => {
    const unsubscribeTokens = apiClient.onTokensChange((nextTokens) => {
      setTokens(nextTokens);
    });

    const unsubscribeSession = apiClient.onSessionExpired((reason) => {
      setAuthError(reason || SESSION_EXPIRED_MESSAGE);
      setUser(null);
      setTokens(null);
      persistAuth(null, null);
      router.replace("/login");
    });

    return () => {
      unsubscribeTokens();
      unsubscribeSession();
    };
  }, [persistAuth, router]);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem(AUTH_STORAGE_KEYS.user);
      const storedTokens = localStorage.getItem(AUTH_STORAGE_KEYS.tokens);

      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
      if (storedTokens) {
        const parsedTokens = JSON.parse(storedTokens) as AuthTokens;
        apiClient.setTokens(parsedTokens);
      }
    } catch (err) {
      console.error("Failed to load auth state:", err);
      persistAuth(null, null);
    } finally {
      setIsLoading(false);
    }
  }, [persistAuth]);

  useEffect(() => {
    if (isLoading) return;
    if (user && tokens) {
      persistAuth(user, tokens);
    } else if (!tokens || !user) {
      persistAuth(null, null);
    }
  }, [isLoading, persistAuth, tokens, user]);

  useEffect(() => {
    if (!tokens?.accessToken) return;

    const expiry = tokens.expiresAt ?? getJwtExpiry(tokens.accessToken);
    if (!expiry) return;

    const timeoutDelay = Math.max(expiry - Date.now() - REFRESH_THRESHOLD_MS, 0);
    const timeout = window.setTimeout(() => {
      apiClient.refreshAccessToken().catch((err) => {
        console.warn("[auth] Failed to refresh token proactively", err);
      });
    }, timeoutDelay);

    return () => window.clearTimeout(timeout);
  }, [tokens?.accessToken, tokens?.expiresAt]);

  const login = useCallback(
    async (email: string, password: string): Promise<LoginResult> => {
      setAuthError(null);

      try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        });

        const payload = await response.json().catch(() => null);
        console.log("[auth] login response", response.status, payload);

        if (!response.ok || !payload?.success) {
          const message =
            payload?.error?.message ||
            (response.status === 401 ? "Invalid email or password" : "Unable to login. Please try again.");

          setAuthError(message);
          return { success: false, error: message };
        }

        const nextUser: AuthUser = payload.data.user;
        const payloadTokens = payload.data.tokens ?? {
          accessToken: payload.data.accessToken,
          refreshToken: payload.data.refreshToken,
          expiresIn: payload.data.expiresIn,
        };

        if (!payloadTokens?.accessToken || !payloadTokens?.refreshToken) {
          const message = "Invalid auth response from server.";
          setAuthError(message);
          console.error("[auth] Missing tokens in response", payload);
          return { success: false, error: message };
        }

        setUser(nextUser);
        apiClient.setTokens(payloadTokens);
        console.log("[auth] login success, tokens persisted");

        return { success: true };
      } catch (err) {
        console.error("[auth] Login request failed:", err);
        const message = "Unable to reach the server. Please try again.";
        setAuthError(message);
        return { success: false, error: message };
      }
    },
    []
  );

  const logout = useCallback(() => {
    const currentTokens = tokens;
    apiClient.clearTokens();
    setUser(null);
    setTokens(null);
    router.replace("/login");

    const performLogout = async () => {
      try {
        await fetch(`${API_BASE_URL}/auth/logout`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(currentTokens?.accessToken ? { Authorization: `Bearer ${currentTokens.accessToken}` } : {}),
          },
          body: JSON.stringify({ refreshToken: currentTokens?.refreshToken }),
        });
      } catch (error) {
        console.warn("[auth] logout request failed", error);
      }
    };

    performLogout();
  }, [router, tokens]);

  const clearError = useCallback(() => setAuthError(null), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      tokens,
      isAuthenticated: Boolean(tokens?.accessToken),
      isLoading,
      authError,
      login,
      logout,
      clearError,
    }),
    [authError, clearError, isLoading, login, logout, tokens, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
