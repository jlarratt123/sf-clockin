"use client";

import { useStore } from "@/store/useStore";
import { dgens } from "@/data/users";

export default function BarStats({ barId }: { barId: string }) {
  const clockIns = useStore((s) => s.clockIns);
  const barClockIns = clockIns.filter((c) => c.barId === barId);
  const myVisits = barClockIns.filter((c) => c.userId === "me").length;

  const dgenCounts: Record<string, number> = {};
  barClockIns.forEach((c) => c.dgenIds.forEach((id) => { dgenCounts[id] = (dgenCounts[id] || 0) + 1; }));
  const topDgens = Object.entries(dgenCounts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => dgens.find((d) => d.id === id)).filter(Boolean);

  return (
    <div className="grid grid-cols-3 gap-3">
      {[
        { label: "Clock-ins", value: barClockIns.length },
        { label: "Your Visits", value: myVisits },
        { label: "Top D-gens", value: null },
      ].map((s, i) => (
        <div key={i} className="bg-[var(--bg-secondary)] rounded-2xl p-3 text-center">
          {s.value !== null ? (
            <p className="text-[22px] font-bold">{s.value}</p>
          ) : (
            <div className="flex justify-center gap-0.5 text-lg h-[30px] items-center">
              {topDgens.length > 0 ? topDgens.map((d) => <span key={d!.id}>{d!.avatar}</span>) : <span className="text-[13px] text-[var(--text-tertiary)]">--</span>}
            </div>
          )}
          <p className="text-[10px] text-[var(--text-tertiary)] font-medium uppercase tracking-wider mt-0.5">{s.label}</p>
        </div>
      ))}
    </div>
  );
}
