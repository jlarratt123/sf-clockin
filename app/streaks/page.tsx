"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { fetchUserStats } from "@/lib/queries";
import RingsDisplay from "@/components/streaks/RingsDisplay";
import StreaksList from "@/components/streaks/StreaksList";

export default function StreaksPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalClockIns: 0, totalDrinks: 0, uniqueBars: 0 });

  useEffect(() => {
    if (user) fetchUserStats(user.id).then(setStats);
  }, [user]);

  return (
    <div className="flex-1 overflow-y-auto bg-[var(--bg)]">
      <div className="px-5 pt-14 pb-8">
        <h1 className="text-[26px] font-bold tracking-tight">Streaks</h1>
        <p className="text-[13px] text-[var(--text-tertiary)] mt-0.5">Your stats</p>

        <div className="bg-[var(--bg-secondary)] rounded-3xl p-5 mt-5 mb-6">
          <RingsDisplay />
          <div className="grid grid-cols-3 gap-3 pt-4 mt-3 border-t border-[var(--border)]">
            {[
              { v: stats.totalDrinks, l: "Total Drinks" },
              { v: stats.totalClockIns, l: "Clock-ins" },
              { v: stats.uniqueBars, l: "Unique Bars" },
            ].map((s) => (
              <div key={s.l} className="text-center">
                <p className="text-[18px] font-bold">{s.v}</p>
                <p className="text-[10px] text-[var(--text-tertiary)] font-medium uppercase tracking-wider">{s.l}</p>
              </div>
            ))}
          </div>
        </div>

        <StreaksList />
      </div>
    </div>
  );
}
