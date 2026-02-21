"use client";

import { useState, useEffect, useMemo } from "react";
import { bars } from "@/data/bars";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import Tag from "@/components/ui/Tag";
import Link from "next/link";
import { Search, MapPin, Clock, ChevronRight } from "lucide-react";

const hoods = ["All", ...Array.from(new Set(bars.map((b) => b.neighborhood))).sort()];

export default function BarsPage() {
  const [search, setSearch] = useState("");
  const [hood, setHood] = useState("All");
  const { user } = useAuth();
  const [barCounts, setBarCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from("clock_ins").select("bar_id");
      const counts: Record<string, number> = {};
      (data || []).forEach((r) => { counts[r.bar_id] = (counts[r.bar_id] || 0) + 1; });
      setBarCounts(counts);
    }
    load();
  }, []);

  const filtered = useMemo(() => {
    return bars.filter((b) => {
      const matchSearch = !search || b.name.toLowerCase().includes(search.toLowerCase());
      const matchHood = hood === "All" || b.neighborhood === hood;
      return matchSearch && matchHood;
    });
  }, [search, hood]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[var(--bg)]">
      <div className="px-5 pt-14 pb-2">
        <h1 className="text-[26px] font-bold tracking-tight">Bars</h1>
        <p className="text-[13px] text-[var(--text-tertiary)] mt-0.5">{bars.length} spots in SF</p>
      </div>

      <div className="px-5 py-2.5">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" />
          <input
            type="text"
            placeholder="Search bars..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[var(--bg-secondary)] rounded-full pl-10 pr-4 py-2.5 text-[14px] placeholder-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20 transition"
          />
        </div>
      </div>

      <div className="px-5 pb-2">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {hoods.map((h) => (
            <button
              key={h}
              onClick={() => setHood(h)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all ${
                hood === h
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--bg-secondary)] text-[var(--text-secondary)]"
              }`}
            >
              {h}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="px-5 pb-6">
          <p className="text-[11px] text-[var(--text-tertiary)] font-medium uppercase tracking-wider mb-3">
            {filtered.length} results
          </p>
          <div className="space-y-0">
            {filtered.map((bar, i) => {
              const count = barCounts[bar.id] || 0;
              return (
                <Link
                  key={bar.id}
                  href={`/bar/${bar.id}`}
                  className={`flex items-center gap-3.5 py-3.5 active:bg-[var(--bg-secondary)] transition-colors ${
                    i < filtered.length - 1 ? "border-b border-[var(--border-light)]" : ""
                  }`}
                >
                  <div className="w-11 h-11 rounded-[14px] bg-[var(--accent-light)] flex items-center justify-center text-[16px] font-bold text-[var(--accent)] shrink-0">
                    {bar.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[15px] font-semibold truncate">{bar.name}</h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <MapPin size={10} className="text-[var(--text-tertiary)] shrink-0" />
                      <span className="text-[12px] text-[var(--text-tertiary)] truncate">{bar.neighborhood}</span>
                      {count > 0 && (
                        <span className="text-[12px] text-[var(--accent)] font-medium ml-1">{count} visits</span>
                      )}
                    </div>
                    {bar.hours && (
                      <div className="flex items-center gap-1 mt-1">
                        <Clock size={9} className="text-[var(--text-tertiary)] shrink-0" />
                        <span className="text-[11px] text-[var(--text-tertiary)] truncate">{bar.hours}</span>
                      </div>
                    )}
                    <div className="flex gap-1 mt-1.5">
                      {bar.tags.slice(0, 3).map((t) => <Tag key={t} label={t} />)}
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-[var(--text-tertiary)] shrink-0" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
