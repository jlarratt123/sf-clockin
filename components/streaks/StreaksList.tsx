"use client";

import { Flame, Calendar, Trophy } from "lucide-react";

const streaks = [
  { icon: Flame, label: "Days Drinking", value: 5, unit: "days in a row", color: "#FF5733", bg: "bg-red-50", best: 12 },
  { icon: Calendar, label: "Weekend Warrior", value: 3, unit: "weekends straight", color: "#7B61FF", bg: "bg-violet-50", best: 8 },
  { icon: Trophy, label: "Bar Loyalty", value: 4, unit: "visits to Zeitgeist", color: "#1B8A6B", bg: "bg-emerald-50", best: 7 },
];

export default function StreaksList() {
  return (
    <div className="space-y-2.5">
      <p className="text-[11px] text-[var(--text-tertiary)] font-medium uppercase tracking-wider">Active Streaks</p>
      {streaks.map((s) => {
        const Icon = s.icon;
        return (
          <div key={s.label} className={`${s.bg} rounded-2xl p-4 flex items-center gap-3.5`}>
            <div className="w-10 h-10 rounded-xl bg-white/80 flex items-center justify-center">
              <Icon size={20} style={{ color: s.color }} />
            </div>
            <div className="flex-1">
              <p className="text-[14px] font-semibold">{s.label}</p>
              <p className="text-[12px] text-[var(--text-secondary)]">{s.value} {s.unit}</p>
            </div>
            <div className="text-right">
              <p className="text-[22px] font-bold" style={{ color: s.color }}>{s.value}</p>
              <p className="text-[10px] text-[var(--text-tertiary)]">Best: {s.best}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
