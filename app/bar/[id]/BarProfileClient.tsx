"use client";

import { useParams, useRouter } from "next/navigation";
import { bars } from "@/data/bars";
import { useStore } from "@/store/useStore";
import BarHeader from "@/components/bar/BarHeader";
import BarStats from "@/components/bar/BarStats";
import PhotoGrid from "@/components/bar/PhotoGrid";
import ClockInCard from "@/components/feed/ClockInCard";
import { ArrowLeft } from "lucide-react";

export default function BarProfileClient() {
  const params = useParams();
  const router = useRouter();
  const barId = params.id as string;
  const bar = bars.find((b) => b.id === barId);
  const clockIns = useStore((s) => s.clockIns);
  const openClockInModal = useStore((s) => s.openClockInModal);
  const barClockIns = clockIns.filter((c) => c.barId === barId);

  if (!bar) return <div className="flex-1 flex items-center justify-center"><p className="text-[var(--text-tertiary)]">Bar not found</p></div>;

  return (
    <div className="flex-1 overflow-y-auto bg-[var(--bg)]">
      <div className="px-5 pt-[max(env(safe-area-inset-top,12px),12px)] pb-6 space-y-5">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-[14px] text-[var(--accent)] font-medium active:opacity-70 pt-1"
        >
          <ArrowLeft size={18} /> Back
        </button>
        <BarHeader bar={bar} />
        <BarStats barId={barId} />
        <PhotoGrid bar={bar} />
        <button
          onClick={() => openClockInModal(barId)}
          className="w-full py-3 bg-[var(--accent)] text-white font-semibold text-[15px] rounded-full active:opacity-90 transition-opacity"
        >
          Clock In Here
        </button>
        {barClockIns.length > 0 && (
          <div>
            <p className="text-[11px] text-[var(--text-tertiary)] font-medium uppercase tracking-wider mb-2">Recent Clock-ins</p>
            {barClockIns.slice(0, 8).map((ci) => <ClockInCard key={ci.id} clockIn={ci} compact />)}
          </div>
        )}
      </div>
    </div>
  );
}
