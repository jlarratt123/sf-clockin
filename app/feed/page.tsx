"use client";

import { useState, useEffect } from "react";
import { useStore } from "@/store/useStore";
import { fetchFeed, FeedClockIn } from "@/lib/queries";
import ClockInCard from "@/components/feed/ClockInCard";

export default function FeedPage() {
  const [clockIns, setClockIns] = useState<FeedClockIn[]>([]);
  const [loading, setLoading] = useState(true);
  const openClockInModal = useStore((s) => s.openClockInModal);
  const clockInModalOpen = useStore((s) => s.clockInModalOpen);
  const activeSession = useStore((s) => s.activeSession);

  const load = async () => {
    setLoading(true);
    const data = await fetchFeed();
    setClockIns(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!clockInModalOpen) load();
  }, [clockInModalOpen]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[var(--bg)]">
      <div className="px-5 pt-14 pb-1 flex items-end justify-between">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight">Feed</h1>
          <p className="text-[13px] text-[var(--text-tertiary)] mt-0.5">
            {activeSession ? "Hop on someone\u2019s train or move to your next bar" : "Clock in or hop on a train"}
          </p>
        </div>
        {activeSession ? (
          <button
            onClick={() => openClockInModal()}
            className="px-4 py-2 bg-[var(--accent)] text-white text-[13px] font-semibold rounded-full active:opacity-90 transition-opacity"
          >
            + Next Bar
          </button>
        ) : (
          <button
            onClick={() => openClockInModal()}
            className="px-4 py-2 bg-[var(--accent)] text-white text-[13px] font-semibold rounded-full active:opacity-90 transition-opacity"
          >
            + Clock In
          </button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto px-5 pb-4">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <p className="text-[13px] text-[var(--text-tertiary)]">Loading...</p>
          </div>
        ) : clockIns.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <p className="text-3xl mb-2">{"\u{1F37B}"}</p>
            <p className="text-[15px] font-semibold">No clock-ins yet</p>
            <p className="text-[13px] text-[var(--text-tertiary)] mt-1">Be the first to clock in!</p>
          </div>
        ) : (
          clockIns.map((ci) => <ClockInCard key={ci.id} clockIn={ci} onDelete={load} />)
        )}
      </div>
    </div>
  );
}
