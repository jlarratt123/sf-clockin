"use client";

import RingsDisplay from "@/components/streaks/RingsDisplay";
import StreaksList from "@/components/streaks/StreaksList";
import { useStore } from "@/store/useStore";

export default function StreaksPage() {
  const clockIns = useStore((s) => s.clockIns);
  const totalDrinks = clockIns.reduce((sum, c) => sum + c.drinks, 0);

  return (
    <div className="flex-1 overflow-y-auto bg-[var(--bg)]">
      <div className="px-5 pt-14 pb-8">
        <h1 className="text-[26px] font-bold tracking-tight">Streaks</h1>
        <p className="text-[13px] text-[var(--text-tertiary)] mt-0.5">Your D-gen stats</p>

        <div className="bg-[var(--bg-secondary)] rounded-3xl p-5 mt-5 mb-6">
          <RingsDisplay />
          <div className="grid grid-cols-3 gap-3 pt-4 mt-3 border-t border-[var(--border)]">
            {[
              { v: totalDrinks, l: "Total Drinks" },
              { v: clockIns.length, l: "Clock-ins" },
              { v: new Set(clockIns.map((c) => c.barId)).size, l: "Unique Bars" },
            ].map((s) => (
              <div key={s.l} className="text-center">
                <p className="text-[18px] font-bold">{s.v}</p>
                <p className="text-[10px] text-[var(--text-tertiary)] font-medium uppercase tracking-wider">{s.l}</p>
              </div>
            ))}
          </div>
        </div>

        <StreaksList />

        <div className="mt-6 bg-[var(--bg-secondary)] rounded-2xl p-4">
          <p className="text-[11px] text-[var(--text-tertiary)] font-medium uppercase tracking-wider mb-3">Leaderboard (This Week)</p>
          {[
            { name: "John", emoji: "🧔", drinks: 14, rank: 1 },
            { name: "Trev", emoji: "🍺", drinks: 12, rank: 2 },
            { name: "Sofia", emoji: "💃", drinks: 11, rank: 3 },
            { name: "Kira", emoji: "💀", drinks: 10, rank: 4 },
            { name: "You", emoji: "🍻", drinks: 8, rank: 5 },
          ].map((e) => (
            <div key={e.name} className={`flex items-center gap-3 py-2.5 border-b border-[var(--border-light)] last:border-0 ${e.name === "You" ? "bg-[var(--accent-light)] -mx-2 px-2 rounded-xl" : ""}`}>
              <span className="text-[14px] font-bold w-6 text-center">
                {e.rank <= 3 ? ["🥇","🥈","🥉"][e.rank-1] : e.rank}
              </span>
              <span className="text-lg">{e.emoji}</span>
              <span className={`flex-1 text-[14px] ${e.name === "You" ? "font-semibold text-[var(--accent)]" : "font-medium"}`}>{e.name}</span>
              <span className="text-[14px] font-semibold">{e.drinks} 🍺</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
