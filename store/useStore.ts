"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ClockIn, seedClockIns } from "@/data/seed-clockins";
import { currentUser } from "@/data/users";

interface AppState {
  clockIns: ClockIn[];
  clockInModalOpen: boolean;
  preselectedBarId: string | null;
  addClockIn: (c: ClockIn) => void;
  openClockInModal: (barId?: string) => void;
  closeClockInModal: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      clockIns: seedClockIns,
      clockInModalOpen: false,
      preselectedBarId: null,
      addClockIn: (c) =>
        set((state) => ({ clockIns: [c, ...state.clockIns] })),
      openClockInModal: (barId) =>
        set({ clockInModalOpen: true, preselectedBarId: barId || null }),
      closeClockInModal: () =>
        set({ clockInModalOpen: false, preselectedBarId: null }),
    }),
    {
      name: "sf-clockin-storage",
      partialize: (state) => ({ clockIns: state.clockIns }),
    }
  )
);

export function getMyClockIns() {
  return useStore.getState().clockIns.filter((c) => c.userId === currentUser.id);
}

export function getBarClockIns(barId: string) {
  return useStore.getState().clockIns.filter((c) => c.barId === barId);
}
