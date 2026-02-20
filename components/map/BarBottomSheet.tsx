"use client";

import { Bar } from "@/data/bars";
import { useStore } from "@/store/useStore";
import Tag from "@/components/ui/Tag";
import BottomSheet from "@/components/ui/BottomSheet";
import Link from "next/link";
import { MapPin, Clock, ChevronRight } from "lucide-react";

interface Props { bar: Bar | null; onClose: () => void; onClockIn: (id: string) => void; }

export default function BarBottomSheet({ bar, onClose, onClockIn }: Props) {
  const clockIns = useStore((s) => s.clockIns);
  const count = bar ? clockIns.filter((c) => c.barId === bar.id).length : 0;

  return (
    <BottomSheet open={!!bar} onClose={onClose}>
      {bar && (
        <div className="space-y-3">
          <div>
            <h3 className="text-[20px] font-semibold tracking-tight">{bar.name}</h3>
            <div className="flex items-center gap-1.5 mt-1 text-[var(--text-secondary)]">
              <MapPin size={12} />
              <span className="text-[13px]">{bar.neighborhood}</span>
              {count > 0 && (
                <>
                  <span className="text-[var(--border)]">·</span>
                  <span className="text-[13px] text-[var(--accent)] font-medium">{count} clock-ins</span>
                </>
              )}
            </div>
            {bar.hours && (
              <div className="flex items-center gap-1.5 mt-1.5 text-[12px] text-[var(--text-tertiary)]">
                <Clock size={11} />
                <span className="truncate">{bar.hours}</span>
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {bar.tags.map((t) => <Tag key={t} label={t} size="md" />)}
            {bar.outdoor && <Tag label="outdoor" size="md" />}
          </div>
          <div className="flex gap-2.5 pt-1">
            <button
              onClick={() => { onClockIn(bar.id); onClose(); }}
              className="flex-1 py-3 bg-[var(--accent)] text-white font-semibold text-[14px] rounded-full active:opacity-90 transition-opacity"
            >
              Clock In
            </button>
            <Link
              href={`/bar/${bar.id}`}
              onClick={onClose}
              className="flex items-center gap-1 px-5 py-3 bg-[var(--bg-secondary)] rounded-full text-[14px] font-medium text-[var(--text)] active:bg-[var(--bg-tertiary)] transition-colors"
            >
              View <ChevronRight size={14} />
            </Link>
          </div>
        </div>
      )}
    </BottomSheet>
  );
}
