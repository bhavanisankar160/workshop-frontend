// ============================================================
// API Base Client
// - Local dev:  uses Vite proxy → http://localhost:8080/api
// - Production: uses VITE_API_URL environment variable
//
// Set in Vercel dashboard:
//   VITE_API_URL = https://your-backend-domain.com
// ============================================================

const BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : "/api";  // falls back to Vite proxy in local dev

// ── Token helpers ────────────────────────────────────────────
export const getToken = (): string | null => localStorage.getItem("wh_token");
export const setToken = (token: string) => localStorage.setItem("wh_token", token);
export const removeToken = () => localStorage.removeItem("wh_token");

export const getUser = () => {
  const raw = localStorage.getItem("wh_user");
  return raw ? JSON.parse(raw) : null;
};
export const setUser = (user: object) =>
  localStorage.setItem("wh_user", JSON.stringify(user));
export const removeUser = () => localStorage.removeItem("wh_user");

// ── HTTP helpers ─────────────────────────────────────────────
async function request<T>(
  method: string,
  path: string,
  body?: unknown
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const json = await res.json();

  if (!res.ok) {
    throw new Error(json?.message || `HTTP error ${res.status}`);
  }

  return json;
}

export const api = {
  get:    <T>(path: string)               => request<T>("GET",    path),
  post:   <T>(path: string, body: unknown) => request<T>("POST",   path, body),
  put:    <T>(path: string, body: unknown) => request<T>("PUT",    path, body),
  delete: <T>(path: string)               => request<T>("DELETE", path),
};
