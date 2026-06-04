import { useAuthStore } from "@/stores/auth.store";
import axios from "axios";

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

// ─── Request interceptor ──────────────────────────────────────────────────────
// The Authorization header is kept in sync via `api.defaults.headers.common`
// by the auth store (useAuthStore.setToken), so no extra work is needed here.
// This interceptor is kept as a clean extension point.
api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error),
);

// ─── Response interceptor ─────────────────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Lazy-import to avoid a circular dependency at module load time.
      await useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  },
);

export default api;
