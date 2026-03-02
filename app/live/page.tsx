"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/store/useStore";
import { useAuth } from "@/lib/auth-context";
import ClockInCard from "@/components/feed/ClockInCard";

export default function LivePage() {
  const { user } = useAuth();
  const router = useRouter();
  const activeSession = useStore((s) => s.activeSession);
  const activeSessionLoaded = useStore((s) => s.activeSessionLoaded);
  const loadActiveSession = useStore((s) => s.loadActiveSession);
  const openClockInModal = useStore((s) => s.openClockInModal);
  const clockInModalOpen = useStore((s) => s.clockInModalOpen);

  useEffect(() => {
    if (user) loadActiveSession(user.id);
  }, [user, clockInModalOpen]);

  useEffect(() => {
    if (activeSessionLoaded && !activeSession) {
      router.replace("/feed");
    }
  }, [activeSessionLoaded, activeSession]);

  if (!activeSessionLoaded || !activeSession) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[var(--bg)]">
        <p className="text-[13px] text-[var(--text-tertiary)]">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[var(--bg)]">
      <div className="px-5 pt-14 pb-1 flex items-end justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <h1 className="text-[26px] font-bold tracking-tight">Your Train</h1>
          </div>
          <p className="text-[13px] text-[var(--text-tertiary)] mt-0.5">You&apos;re live right now</p>
        </div>
        <button
          onClick={() => openClockInModal()}
          className="px-4 py-2 bg-[var(--accent)] text-white text-[13px] font-semibold rounded-full active:opacity-90 transition-opacity"
        >
          + Next Bar
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 pb-4 pt-2">
        <ClockInCard clockIn={activeSession} onDelete={() => router.replace("/feed")} />
      </div>
    </div>
  );
}
