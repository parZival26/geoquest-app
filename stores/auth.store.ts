import api from "@/services/api";
import * as SecureStore from "expo-secure-store";
import { create } from "zustand";

const TOKEN_KEY = "auth_token";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  points: number;
}

interface AuthState {
  token: string | null;
  user: User | null;
  isLoading: boolean;
  isInitialized: boolean;

  // Actions
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  fetchProfile: () => Promise<void>;
  logout: () => Promise<void>;
  setToken: (token: string | null) => Promise<void>;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  user: null,
  isLoading: false,
  isInitialized: false,

  /**
   * Call once at app startup (e.g. inside a root layout useEffect).
   * Reads the persisted token and, if present, loads the user profile.
   */
  initialize: async () => {
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      if (token) {
        set({ token });
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        await get().fetchProfile();
      }
    } catch {
      // Corrupt / missing token — treat as logged-out
      await get().logout();
    } finally {
      set({ isInitialized: true });
    }
  },

  /**
   * Persists (or clears) the token both in memory and SecureStore,
   * and keeps the axios default header in sync.
   */
  setToken: async (token: string | null) => {
    if (token) {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      delete api.defaults.headers.common["Authorization"];
    }
    set({ token });
  },

  login: async (email: string, password: string) => {
    set({ isLoading: true });
    try {
      const { data } = await api.post<{ access_token: string }>("/auth/login", {
        email,
        password,
      });
      await get().setToken(data.access_token);
      await get().fetchProfile();
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (email: string, password: string, name: string) => {
    set({ isLoading: true });
    try {
      const { data } = await api.post<User>("/auth/register", {
        email,
        password,
        name,
      });
      // Registration does not return a token — set the user directly.
      // The caller should redirect to login afterwards.
      set({ user: data });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchProfile: async () => {
    const { data } = await api.get<User>("/auth/profile");
    set({ user: data });
  },

  logout: async () => {
    await get().setToken(null);
    set({ user: null });
  },
}));
