import { Buffer } from "buffer";

const decodeBase64 = (value: string): string => {
  if (typeof window !== "undefined" && typeof window.atob === "function") {
    return window.atob(value);
  }
  return Buffer.from(value, "base64").toString("utf-8");
};

const normalizeBase64 = (value: string): string => {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const padLength = 4 - (padded.length % 4 || 4);
  return padded + "=".repeat(padLength % 4);
};

export function decodeJwtPayload<T = Record<string, unknown>>(token: string): T | null {
  try {
    const [, payload] = token.split(".");
    if (!payload) return null;
    const normalized = normalizeBase64(payload);
    return JSON.parse(decodeBase64(normalized)) as T;
  } catch {
    return null;
  }
}

export function getJwtExpiry(token: string): number | null {
  const payload = decodeJwtPayload<{ exp?: number }>(token);
  if (payload?.exp) {
    return payload.exp * 1000;
  }
  return null;
}

export function isJwtExpiringSoon(token: string, thresholdMs = 60000): boolean {
  const expiry = getJwtExpiry(token);
  if (!expiry) return false;
  return expiry - Date.now() <= thresholdMs;
}
