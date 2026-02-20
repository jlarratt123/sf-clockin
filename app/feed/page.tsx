"use client";

import { useStore } from "@/store/useStore";
import ClockInCard from "@/components/feed/ClockInCard";

export default function FeedPage() {
  const clockIns = useStore((s) => s.clockIns);
  const openClockInModal = useStore((s) => s.openClockInModal);

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[var(--bg)]">
      <div className="px-5 pt-14 pb-1 flex items-end justify-between">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight">Feed</h1>
          <p className="text-[13px] text-[var(--text-tertiary)] mt-0.5">Recent clock-ins</p>
        </div>
        <button
          onClick={() => openClockInModal()}
          className="px-4 py-2 bg-[var(--accent)] text-white text-[13px] font-semibold rounded-full active:opacity-90 transition-opacity"
        >
          + Clock In
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 pb-4">
        {clockIns.map((ci) => (
          <ClockInCard key={ci.id} clockIn={ci} />
        ))}
      </div>
    </div>
  );
}
