"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { bars, Bar } from "@/data/bars";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { getUserBarIds, toggleBeen, toggleFavorite, toggleWantToTry } from "@/lib/bar-lists";
import Tag from "@/components/ui/Tag";
import Link from "next/link";
import toast from "react-hot-toast";
import { Search, MapPin, Clock, Heart, Bookmark, CheckCircle2 } from "lucide-react";

type Tab = "all" | "been" | "favorites" | "want";

const hoods = ["All", ...Array.from(new Set(bars.map((b) => b.neighborhood))).sort()];

const toastStyle = {
  style: { background: "#fff", color: "#1A1A1A", borderRadius: "100px", fontSize: "14px", fontWeight: "600", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" },
  iconTheme: { primary: "#1B8A6B", secondary: "#fff" } as const,
};

export default function BarsPage() {
  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [hood, setHood] = useState("All");
  const { user } = useAuth();
  const [barCounts, setBarCounts] = useState<Record<string, number>>({});
  const [beenIds, setBeenIds] = useState<Set<string>>(new Set());
  const [favIds, setFavIds] = useState<Set<string>>(new Set());
  const [wantIds, setWantIds] = useState<Set<string>>(new Set());

  const loadData = useCallback(async () => {
    const { data } = await supabase.from("clock_ins").select("bar_id");
    const counts: Record<string, number> = {};
    (data || []).forEach((r) => { counts[r.bar_id] = (counts[r.bar_id] || 0) + 1; });
    setBarCounts(counts);

    if (user) {
      const lists = await getUserBarIds(user.id);
      setBeenIds(lists.been);
      setFavIds(lists.favorites);
      setWantIds(lists.wantToTry);
    }
  }, [user]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleFavorite = async (e: React.MouseEvent, barId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;
    const isFav = favIds.has(barId);
    const ok = await toggleFavorite(user.id, barId, isFav);
    if (ok) {
      setFavIds((prev) => {
        const next = new Set(prev);
        isFav ? next.delete(barId) : next.add(barId);
        return next;
      });
      toast.success(isFav ? "Removed from favorites" : "Added to favorites", toastStyle);
    }
  };

  const handleWantToTry = async (e: React.MouseEvent, barId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;
    const isWant = wantIds.has(barId);
    const ok = await toggleWantToTry(user.id, barId, isWant);
    if (ok) {
      setWantIds((prev) => {
        const next = new Set(prev);
        isWant ? next.delete(barId) : next.add(barId);
        return next;
      });
      toast.success(isWant ? "Removed from list" : "Added to Want to Try", toastStyle);
    }
  };

  const handleBeen = async (e: React.MouseEvent, barId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;
    const is = beenIds.has(barId);
    const ok = await toggleBeen(user.id, barId, is);
    if (ok) {
      setBeenIds((prev) => {
        const next = new Set(prev);
        is ? next.delete(barId) : next.add(barId);
        return next;
      });
      toast.success(is ? "Removed from Been" : "Marked as Been", toastStyle);
    }
  };

  const featuredIds = new Set(["364", "75", "405", "199", "58"]);

  const filtered = useMemo(() => {
    let list = bars;

    if (tab === "been") list = bars.filter((b) => beenIds.has(b.id));
    else if (tab === "favorites") list = bars.filter((b) => favIds.has(b.id));
    else if (tab === "want") list = bars.filter((b) => wantIds.has(b.id));

    const matched = list.filter((b) => {
      const matchSearch = !search || b.name.toLowerCase().includes(search.toLowerCase());
      const matchHood = hood === "All" || b.neighborhood === hood;
      return matchSearch && matchHood;
    });

    if (tab === "all" && !search && hood === "All") {
      const featured = matched.filter((b) => featuredIds.has(b.id));
      const rest = matched.filter((b) => !featuredIds.has(b.id));
      return [...featured, ...rest];
    }

    return matched;
  }, [search, hood, tab, beenIds, favIds, wantIds]);

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: "all", label: "All", count: bars.length },
    { key: "been", label: "Been", count: beenIds.size },
    { key: "favorites", label: "Favorites", count: favIds.size },
    { key: "want", label: "Want to Try", count: wantIds.size },
  ];

  const emptyStates: Record<Tab, { emoji: string; title: string; desc: string }> = {
    all: { emoji: "🍺", title: "No bars found", desc: "Try a different search" },
    been: { emoji: "🗺️", title: "No bars visited yet", desc: "Mark bars as visited or clock in to see them here" },
    favorites: { emoji: "❤️", title: "No favorites yet", desc: "Tap the heart on any bar to save it" },
    want: { emoji: "📌", title: "None saved yet", desc: "Tap the bookmark on any bar to add it to your list" },
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[var(--bg)]">
      <div className="px-5 pt-14 pb-2">
        <h1 className="text-[26px] font-bold tracking-tight">Bars</h1>
        <p className="text-[13px] text-[var(--text-tertiary)] mt-0.5">{bars.length} spots in SF</p>
      </div>

      {/* Subtabs */}
      <div className="px-5 py-2">
        <div className="flex bg-[var(--bg-secondary)] rounded-2xl p-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 py-2 rounded-xl text-[12px] font-semibold transition-all ${
                tab === t.key
                  ? "bg-white text-[var(--text)] shadow-sm"
                  : "text-[var(--text-tertiary)]"
              }`}
            >
              {t.label}
              {t.count !== undefined && tab === t.key && (
                <span className="ml-1 text-[var(--accent)]">{t.count}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 py-1.5">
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

      {tab === "all" && (
        <div className="px-5 pb-1.5">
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
      )}

      <div className="flex-1 overflow-y-auto">
        <div className="px-5 pb-6">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <p className="text-3xl mb-2">{emptyStates[tab].emoji}</p>
              <p className="text-[15px] font-semibold">{emptyStates[tab].title}</p>
              <p className="text-[13px] text-[var(--text-tertiary)] mt-1">{emptyStates[tab].desc}</p>
            </div>
          ) : (
            <>
              <p className="text-[11px] text-[var(--text-tertiary)] font-medium uppercase tracking-wider mb-3">
                {filtered.length} {tab === "all" ? "results" : "bars"}
              </p>
              {filtered.map((bar, i) => {
                const count = barCounts[bar.id] || 0;
                const isFav = favIds.has(bar.id);
                const isWant = wantIds.has(bar.id);
                const isBeen = beenIds.has(bar.id);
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
                        {isBeen && (
                          <span className="text-[11px] text-[var(--accent)] font-medium ml-1">visited</span>
                        )}
                        {count > 0 && (
                          <span className="text-[11px] text-[var(--text-tertiary)] ml-1">{count}x</span>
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
                    <div className="flex flex-col gap-1.5 shrink-0">
                      <button
                        onClick={(e) => handleBeen(e, bar.id)}
                        className="p-1.5 rounded-full active:bg-[var(--bg-secondary)]"
                      >
                        <CheckCircle2
                          size={16}
                          className={isBeen ? "text-[var(--accent)] fill-[var(--accent)]/20" : "text-[var(--text-tertiary)]"}
                        />
                      </button>
                      <button
                        onClick={(e) => handleFavorite(e, bar.id)}
                        className="p-1.5 rounded-full active:bg-[var(--bg-secondary)]"
                      >
                        <Heart
                          size={16}
                          className={isFav ? "text-red-500 fill-red-500" : "text-[var(--text-tertiary)]"}
                        />
                      </button>
                      <button
                        onClick={(e) => handleWantToTry(e, bar.id)}
                        className="p-1.5 rounded-full active:bg-[var(--bg-secondary)]"
                      >
                        <Bookmark
                          size={16}
                          className={isWant ? "text-[var(--accent)] fill-[var(--accent)]" : "text-[var(--text-tertiary)]"}
                        />
                      </button>
                    </div>
                  </Link>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
