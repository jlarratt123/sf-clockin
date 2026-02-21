"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { bars } from "@/data/bars";
import { useStore } from "@/store/useStore";
import { useAuth } from "@/lib/auth-context";
import { fetchBarClockIns, FeedClockIn } from "@/lib/queries";
import { toggleBeen, toggleFavorite, toggleWantToTry } from "@/lib/bar-lists";
import { supabase } from "@/lib/supabase";
import BarHeader from "@/components/bar/BarHeader";
import BarStats from "@/components/bar/BarStats";
import PhotoGrid from "@/components/bar/PhotoGrid";
import dynamic from "next/dynamic";
import ClockInCard from "@/components/feed/ClockInCard";

const BarMiniMap = dynamic(() => import("@/components/bar/BarMiniMap"), { ssr: false });
import toast from "react-hot-toast";
import { ArrowLeft, Heart, Bookmark, CheckCircle2 } from "lucide-react";

const toastStyle = {
  style: { background: "#fff", color: "#1A1A1A", borderRadius: "100px", fontSize: "14px", fontWeight: "600", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" },
  iconTheme: { primary: "#1B8A6B", secondary: "#fff" } as const,
};

export default function BarProfileClient() {
  const params = useParams();
  const router = useRouter();
  const barId = params.id as string;
  const bar = bars.find((b) => b.id === barId);
  const { user } = useAuth();
  const openClockInModal = useStore((s) => s.openClockInModal);
  const clockInModalOpen = useStore((s) => s.clockInModalOpen);
  const [clockIns, setClockIns] = useState<FeedClockIn[]>([]);
  const [isBeen, setIsBeen] = useState(false);
  const [isFav, setIsFav] = useState(false);
  const [isWant, setIsWant] = useState(false);

  useEffect(() => {
    fetchBarClockIns(barId).then(setClockIns);
    if (user) {
      supabase.from("been_to").select("bar_id").eq("user_id", user.id).eq("bar_id", barId).maybeSingle().then(({ data }) => setIsBeen(!!data));
      supabase.from("favorites").select("bar_id").eq("user_id", user.id).eq("bar_id", barId).maybeSingle().then(({ data }) => setIsFav(!!data));
      supabase.from("want_to_try").select("bar_id").eq("user_id", user.id).eq("bar_id", barId).maybeSingle().then(({ data }) => setIsWant(!!data));
    }
  }, [barId, user]);

  useEffect(() => {
    if (!clockInModalOpen) fetchBarClockIns(barId).then(setClockIns);
  }, [clockInModalOpen, barId]);

  const handleBeen = async () => {
    if (!user) return;
    const ok = await toggleBeen(user.id, barId, isBeen);
    if (ok) { setIsBeen(!isBeen); toast.success(isBeen ? "Removed from Been" : "Marked as Been", toastStyle); }
  };

  const handleFav = async () => {
    if (!user) return;
    const ok = await toggleFavorite(user.id, barId, isFav);
    if (ok) { setIsFav(!isFav); toast.success(isFav ? "Removed from favorites" : "Added to favorites", toastStyle); }
  };

  const handleWant = async () => {
    if (!user) return;
    const ok = await toggleWantToTry(user.id, barId, isWant);
    if (ok) { setIsWant(!isWant); toast.success(isWant ? "Removed from list" : "Added to Want to Try", toastStyle); }
  };

  if (!bar) return <div className="flex-1 flex items-center justify-center"><p className="text-[var(--text-tertiary)]">Bar not found</p></div>;

  return (
    <div className="flex-1 overflow-y-auto bg-[var(--bg)]">
      <div className="px-5 pt-[max(env(safe-area-inset-top,12px),12px)] pb-6 space-y-5">
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-1.5 text-[14px] text-[var(--accent)] font-medium active:opacity-70 pt-1"
          >
            <ArrowLeft size={18} /> Back
          </button>
          <div className="flex gap-1.5">
            <button onClick={handleBeen} className="p-2 rounded-full active:bg-[var(--bg-secondary)]">
              <CheckCircle2 size={20} className={isBeen ? "text-[var(--accent)] fill-[var(--accent)]/20" : "text-[var(--text-tertiary)]"} />
            </button>
            <button onClick={handleFav} className="p-2 rounded-full active:bg-[var(--bg-secondary)]">
              <Heart size={20} className={isFav ? "text-red-500 fill-red-500" : "text-[var(--text-tertiary)]"} />
            </button>
            <button onClick={handleWant} className="p-2 rounded-full active:bg-[var(--bg-secondary)]">
              <Bookmark size={20} className={isWant ? "text-[var(--accent)] fill-[var(--accent)]" : "text-[var(--text-tertiary)]"} />
            </button>
          </div>
        </div>
        <BarHeader bar={bar} />
        <BarStats barId={barId} />
        <PhotoGrid bar={bar} />
        <BarMiniMap bar={bar} />
        <button
          onClick={() => openClockInModal(barId)}
          className="w-full py-3 bg-[var(--accent)] text-white font-semibold text-[15px] rounded-full active:opacity-90 transition-opacity"
        >
          Clock In Here
        </button>
        {clockIns.length > 0 && (
          <div>
            <p className="text-[11px] text-[var(--text-tertiary)] font-medium uppercase tracking-wider mb-2">Recent Clock-ins</p>
            {clockIns.slice(0, 8).map((ci) => <ClockInCard key={ci.id} clockIn={ci} compact />)}
          </div>
        )}
      </div>
    </div>
  );
}
