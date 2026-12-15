import axios from "axios";

import { useUiStore } from "@/lib/uiStore.ts";

// The backend's response envelope (http_response.go). data and error are omitempty there.
export type ApiEnvelope<T> = {
  success: boolean;
  status_code: number;
  message: string;
  data?: T;
  error?: { code: string; message: string; details?: string[] };
};

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, // sends the httpOnly cookie on every request
  timeout: 10000, // ADR-018: a request that hangs becomes a failure, not a frozen Busy
});

// CSRF header on every mutation; without it the server answers 403 (SRS §3.5).
api.interceptors.request.use((config) => {
  if (!["get", "head", "options"].includes(config.method ?? "")) {
    config.headers["X-CSRF-Protection"] = "1";
  }
  return config;
});

// Mid-session expiry only: it raises a flag, the authenticated layout shows 2.13 (ADR-038 §13).
// The profile call (the route loader owns first-load 401s) and the sign-in calls
// (the login and register screens show their own errors) are handled by their own screens.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url: string = err.config?.url ?? "";
    const handledElsewhere =
      url.startsWith("/auth/") || url.includes("/user/profile");
    if (err.response?.status === 401 && !handledElsewhere) {
      useUiStore.getState().setSessionEnded(true);
    }
    return Promise.reject(err);
  },
);
