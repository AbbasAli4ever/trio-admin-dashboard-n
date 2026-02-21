// API Client with authentication, refresh, and global error handling

import type { AuthTokens } from "@/types/auth";
import { getJwtExpiry } from "@/lib/utils/jwt";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.triobymaham.com/api/v1";

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface RequestOptions extends RequestInit {
  requiresAuth?: boolean;
}

type TokenListener = (tokens: AuthTokens | null) => void;
type SessionListener = (reason?: string) => void;

class ApiClient {
  private baseUrl: string;
  private tokens: AuthTokens | null = null;
  private refreshPromise: Promise<AuthTokens | null> | null = null;
  private tokenListeners = new Set<TokenListener>();
  private sessionListeners = new Set<SessionListener>();

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private enrichTokens(tokens: AuthTokens): AuthTokens {
    const expiresAt =
      tokens.expiresAt ??
      (tokens.expiresIn ? Date.now() + tokens.expiresIn * 1000 : getJwtExpiry(tokens.accessToken) ?? undefined);
    return {
      ...tokens,
      expiresAt,
    };
  }

  setTokens(tokens: AuthTokens | null) {
    if (tokens) {
      this.tokens = this.enrichTokens(tokens);
    } else {
      this.tokens = null;
    }
    this.notifyTokenListeners(this.tokens);
  }

  clearTokens(options: { notify?: boolean; reason?: string } = {}) {
    this.tokens = null;
    this.notifyTokenListeners(null);
    if (options.notify) {
      this.notifySessionListeners(options.reason);
    }
  }

  onTokensChange(listener: TokenListener): () => void {
    this.tokenListeners.add(listener);
    return () => this.tokenListeners.delete(listener);
  }

  onSessionExpired(listener: SessionListener): () => void {
    this.sessionListeners.add(listener);
    return () => this.sessionListeners.delete(listener);
  }

  getAuthToken(): string | null {
    return this.tokens?.accessToken ?? null;
  }

  getTokens(): AuthTokens | null {
    return this.tokens;
  }

  private notifyTokenListeners(tokens: AuthTokens | null) {
    this.tokenListeners.forEach((listener) => listener(tokens));
  }

  private notifySessionListeners(reason?: string) {
    this.sessionListeners.forEach((listener) => listener(reason));
  }

  private async parseResponseBody(response: Response) {
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return response.json();
    }
    return response.text();
  }

  private createApiError(response: Response, data: any): ApiError {
    if (data && typeof data === "object" && data.error) {
      return new ApiError(
        response.status,
        data.error.code || "UNKNOWN_ERROR",
        data.error.message || "An error occurred",
        data.error.details
      );
    }
    return new ApiError(response.status, "HTTP_ERROR", `HTTP ${response.status}: ${response.statusText}`);
  }

  private async tryRefreshTokens(): Promise<AuthTokens | null> {
    if (!this.tokens?.refreshToken) {
      return null;
    }

    if (!this.refreshPromise) {
      this.refreshPromise = this.performTokenRefresh();
    }

    try {
      return await this.refreshPromise;
    } finally {
      this.refreshPromise = null;
    }
  }

  private async performTokenRefresh(): Promise<AuthTokens | null> {
    if (!this.tokens?.refreshToken) {
      return null;
    }

    try {
      const response = await fetch(`${this.baseUrl}/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken: this.tokens.refreshToken }),
      });

      const data = await this.parseResponseBody(response).catch(() => null);

      if (!response.ok || !data?.success) {
        this.clearTokens({ notify: true, reason: "Session expired. Please sign in again." });
        if (data && typeof data === "object" && data.error) {
          throw new ApiError(
            response.status,
            data.error.code || "UNAUTHORIZED",
            data.error.message || "Session expired"
          );
        }
        throw new ApiError(response.status, "UNAUTHORIZED", "Session expired");
      }

      const tokenPayload = data.data?.tokens ?? data.data;
      if (!tokenPayload?.accessToken || !tokenPayload?.refreshToken) {
        this.clearTokens({ notify: true, reason: "Session expired. Please sign in again." });
        throw new ApiError(401, "UNAUTHORIZED", "Invalid refresh response");
      }

      const normalized = this.enrichTokens({
        accessToken: tokenPayload.accessToken,
        refreshToken: tokenPayload.refreshToken,
        expiresIn: tokenPayload.expiresIn ?? tokenPayload.accessTokenExpiresIn,
      });

      this.tokens = normalized;
      this.notifyTokenListeners(this.tokens);

      return this.tokens;
    } catch (error) {
      this.clearTokens({ notify: true, reason: "Session expired. Please sign in again." });
      if (error instanceof ApiError) {
        throw error;
      }
      if (error instanceof Error) {
        throw new ApiError(0, "NETWORK_ERROR", error.message);
      }
      throw new ApiError(0, "UNKNOWN_ERROR", "Failed to refresh session");
    }
  }

  async refreshAccessToken(): Promise<AuthTokens | null> {
    return this.tryRefreshTokens();
  }

  private isUnauthorized(response: Response, data: any) {
    if (response.status !== 401) return false;
    if (data && typeof data === "object" && data.error?.code) {
      return data.error.code === "UNAUTHORIZED";
    }
    return true;
  }

  private async request<T>(endpoint: string, options: RequestOptions = {}, retry = false): Promise<T> {
    const { requiresAuth = true, headers = {}, ...fetchOptions } = options;

    const requestHeaders = new Headers({
      "Content-Type": "application/json",
    });

    new Headers(headers).forEach((value, key) => {
      requestHeaders.set(key, value);
    });

    if (requiresAuth && this.tokens?.accessToken) {
      requestHeaders.set("Authorization", `Bearer ${this.tokens.accessToken}`);
    }

    const url = `${this.baseUrl}${endpoint}`;

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        headers: requestHeaders,
      });

      const data = await this.parseResponseBody(response);

      if (!response.ok) {
        if (requiresAuth && !retry && this.isUnauthorized(response, data)) {
          const refreshed = await this.tryRefreshTokens();
          if (refreshed?.accessToken) {
            return this.request<T>(endpoint, options, true);
          }
          this.clearTokens({ notify: true, reason: data?.error?.message || "Session expired. Please sign in again." });
        }
        throw this.createApiError(response, data);
      }

      return data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      if (error instanceof Error) {
        throw new ApiError(0, "NETWORK_ERROR", error.message);
      }
      throw new ApiError(0, "UNKNOWN_ERROR", "An unknown error occurred");
    }
  }

  async get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "GET" });
  }

  async post<T>(endpoint: string, body?: any, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  async put<T>(endpoint: string, body?: any, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  async patch<T>(endpoint: string, body?: any, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  async delete<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: "DELETE" });
  }

  async upload<T>(
    endpoint: string,
    formData: FormData,
    options?: RequestOptions,
    retry = false
  ): Promise<T> {
    const { requiresAuth = true, headers = {}, ...fetchOptions } = options || {};

    const requestHeaders = new Headers(headers);

    if (requiresAuth && this.tokens?.accessToken) {
      requestHeaders.set("Authorization", `Bearer ${this.tokens.accessToken}`);
    }

    const url = `${this.baseUrl}${endpoint}`;

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        method: "POST",
        headers: requestHeaders,
        body: formData,
      });

      const data = await this.parseResponseBody(response);

      if (!response.ok) {
        if (requiresAuth && !retry && this.isUnauthorized(response, data)) {
          const refreshed = await this.tryRefreshTokens();
          if (refreshed?.accessToken) {
            return this.upload<T>(endpoint, formData, options, true);
          }
          this.clearTokens({ notify: true, reason: data?.error?.message || "Session expired. Please sign in again." });
        }
        throw this.createApiError(response, data);
      }

      return data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      if (error instanceof Error) {
        throw new ApiError(0, "NETWORK_ERROR", error.message);
      }
      throw new ApiError(0, "UNKNOWN_ERROR", "An unknown error occurred");
    }
  }
}

// Singleton instance
export const apiClient = new ApiClient(API_BASE_URL);
