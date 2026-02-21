"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";

export default function BarStats({ barId }: { barId: string }) {
  const { user } = useAuth();
  const [totalClockIns, setTotalClockIns] = useState(0);
  const [myVisits, setMyVisits] = useState(0);
  const [uniqueVisitors, setUniqueVisitors] = useState(0);

  useEffect(() => {
    async function load() {
      const { count } = await supabase
        .from("clock_ins")
        .select("*", { count: "exact", head: true })
        .eq("bar_id", barId);
      setTotalClockIns(count || 0);

      if (user) {
        const { count: mine } = await supabase
          .from("clock_ins")
          .select("*", { count: "exact", head: true })
          .eq("bar_id", barId)
          .eq("user_id", user.id);
        setMyVisits(mine || 0);
      }

      const { data } = await supabase
        .from("clock_ins")
        .select("user_id")
        .eq("bar_id", barId);
      setUniqueVisitors(new Set((data || []).map((r) => r.user_id)).size);
    }
    load();
  }, [barId, user]);

  return (
    <div className="grid grid-cols-3 gap-3">
      {[
        { label: "Clock-ins", value: totalClockIns },
        { label: "Your Visits", value: myVisits },
        { label: "Visitors", value: uniqueVisitors },
      ].map((s, i) => (
        <div key={i} className="bg-[var(--bg-secondary)] rounded-2xl p-3 text-center">
          <p className="text-[22px] font-bold">{s.value}</p>
          <p className="text-[10px] text-[var(--text-tertiary)] font-medium uppercase tracking-wider mt-0.5">{s.label}</p>
        </div>
      ))}
    </div>
  );
}
