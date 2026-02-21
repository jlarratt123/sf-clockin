"use client";

import { create } from "zustand";

interface AppState {
  clockInModalOpen: boolean;
  preselectedBarId: string | null;
  openClockInModal: (barId?: string) => void;
  closeClockInModal: () => void;
}

export const useStore = create<AppState>()((set) => ({
  clockInModalOpen: false,
  preselectedBarId: null,
  openClockInModal: (barId) =>
    set({ clockInModalOpen: true, preselectedBarId: barId || null }),
  closeClockInModal: () =>
    set({ clockInModalOpen: false, preselectedBarId: null }),
}));
