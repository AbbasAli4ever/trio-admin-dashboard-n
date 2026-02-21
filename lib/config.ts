export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000/api/v1";

export const AUTH_STORAGE_KEYS = {
  user: "trio_admin_user",
  tokens: "trio_admin_tokens",
};
