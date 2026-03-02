"use client";

import { create } from "zustand";
import { FeedClockIn, fetchActiveSession } from "@/lib/queries";

interface AppState {
  clockInModalOpen: boolean;
  preselectedBarId: string | null;
  activeSession: FeedClockIn | null;
  activeSessionLoaded: boolean;
  openClockInModal: (barId?: string) => void;
  closeClockInModal: () => void;
  loadActiveSession: (userId: string) => Promise<void>;
  clearActiveSession: () => void;
}

export const useStore = create<AppState>()((set) => ({
  clockInModalOpen: false,
  preselectedBarId: null,
  activeSession: null,
  activeSessionLoaded: false,
  openClockInModal: (barId) =>
    set({ clockInModalOpen: true, preselectedBarId: barId || null }),
  closeClockInModal: () =>
    set({ clockInModalOpen: false, preselectedBarId: null }),
  loadActiveSession: async (userId: string) => {
    const session = await fetchActiveSession(userId);
    set({ activeSession: session, activeSessionLoaded: true });
  },
  clearActiveSession: () => set({ activeSession: null, activeSessionLoaded: false }),
}));
