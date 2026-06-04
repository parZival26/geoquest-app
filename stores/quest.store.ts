import api from "@/services/api";
import { create } from "zustand";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Quest {
  id: string;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  points: number;
  createdAt: string;
}

export interface QuestPaginatedResponse {
  data: Quest[];
  total: number;
  page: number;
  lastPage: number;
}

export interface FetchQuestsParams {
  page?: number;
  limit?: number;
  onlyIncomplete?: boolean;
}

export interface VerifyQuestPayload {
  latitude: number;
  longitude: number;
  gpsTimestamp: number;
  qrHash: string;
}

interface QuestState {
  quests: Quest[];
  total: number;
  page: number;
  lastPage: number;
  isLoading: boolean;
  isVerifying: boolean;
  error: string | null;

  // Actions
  fetchQuests: (params?: FetchQuestsParams) => Promise<void>;
  fetchNextPage: () => Promise<void>;
  verifyQuest: (id: string, payload: VerifyQuestPayload) => Promise<void>;
  reset: () => void;
}

// ─── Store ────────────────────────────────────────────────────────────────────

const DEFAULT_PARAMS: Required<FetchQuestsParams> = {
  page: 1,
  limit: 10,
  onlyIncomplete: false,
};

export const useQuestStore = create<QuestState>((set, get) => ({
  quests: [],
  total: 0,
  page: 1,
  lastPage: 1,
  isLoading: false,
  isVerifying: false,
  error: null,

  /**
   * Fetch a page of quests. Replaces the current list.
   * Defaults: page 1, limit 10, all quests.
   */
  fetchQuests: async (params: FetchQuestsParams = {}) => {
    const { page, limit, onlyIncomplete } = { ...DEFAULT_PARAMS, ...params };

    set({ isLoading: true, error: null });
    try {
      const { data } = await api.get<QuestPaginatedResponse>("/quests", {
        params: {
          page,
          limit,
          // Only send the flag when it's true — avoids a redundant ?onlyIncomplete=false
          ...(onlyIncomplete ? { onlyIncomplete: true } : {}),
        },
      });

      set({
        quests: data.data,
        total: data.total,
        page: data.page,
        lastPage: data.lastPage,
      });
    } catch (e: any) {
      const message =
        e?.response?.data?.message ?? "No se pudieron cargar las misiones.";
      set({ error: Array.isArray(message) ? message.join("\n") : message });
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * Append the next page to the existing list (infinite-scroll / load-more).
   * Does nothing if already on the last page.
   */
  fetchNextPage: async () => {
    const { page, lastPage, quests, isLoading } = get();
    if (isLoading || page >= lastPage) return;

    const nextPage = page + 1;
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.get<QuestPaginatedResponse>("/quests", {
        params: { page: nextPage, limit: DEFAULT_PARAMS.limit },
      });

      set({
        quests: [...quests, ...data.data],
        total: data.total,
        page: data.page,
        lastPage: data.lastPage,
      });
    } catch (e: any) {
      const message =
        e?.response?.data?.message ?? "No se pudieron cargar más misiones.";
      set({ error: Array.isArray(message) ? message.join("\n") : message });
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * Verify a quest by UUID. Throws on failure so the caller can handle errors.
   */
  verifyQuest: async (id: string, payload: VerifyQuestPayload) => {
    set({ isVerifying: true, error: null });
    try {
      await api.post(`/quests/${id}/verify`, payload);
    } catch (e: any) {
      const message =
        e?.response?.data?.message ?? "No se pudo verificar la misión.";
      const errorStr = Array.isArray(message) ? message.join("\n") : message;
      set({ error: errorStr });
      throw new Error(errorStr);
    } finally {
      set({ isVerifying: false });
    }
  },

  /** Clear all quest state (e.g. on logout). */
  reset: () =>
    set({
      quests: [],
      total: 0,
      page: 1,
      lastPage: 1,
      isLoading: false,
      isVerifying: false,
      error: null,
    }),
}));
