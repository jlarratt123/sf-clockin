"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { FeedClockIn } from "@/lib/queries";
import { useAuth } from "@/lib/auth-context";
import { timeAgo } from "@/lib/utils";
import { toggleCheers, getCheersCount, hasUserCheered, getComments, addComment, deleteComment, getHopOns, hopOn, removeHopOn, isTrainActive, closeTrain } from "@/lib/social";
import { deleteClockIn, deleteSession } from "@/lib/queries";
import { uploadClockInPhoto, compressImage } from "@/lib/photos";
import { supabase } from "@/lib/supabase";
import { bars } from "@/data/bars";
import Link from "next/link";
import toast from "react-hot-toast";
import dynamic from "next/dynamic";
import { MessageCircle, Camera, Send, Trash2, MapPin, Plus, ImagePlus, X, ChevronLeft, ChevronRight } from "lucide-react";

const RouteMap = dynamic(() => import("./RouteMap"), { ssr: false });

const toastStyle = {
  style: { background: "#fff", color: "#1A1A1A", borderRadius: "100px", fontSize: "14px", fontWeight: "600", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" },
  iconTheme: { primary: "#1B8A6B", secondary: "#fff" } as const,
};

interface HopOnData { id: string; userId: string; userName: string; userAvatar: string | null; photoUrl: string | null; caption: string; }
interface CommentData { id: string; userId: string; userName: string; userAvatar: string | null; text: string; createdAt: string; }
interface PhotoSlide { url: string; name: string; avatar: string | null; }

function getAchievement(barCount: number): { emoji: string; label: string; bg: string; text: string } {
  if (barCount >= 4) return { emoji: "\u{1F3C6}", label: "Homelife at Risk", bg: "bg-yellow-50", text: "text-yellow-700" };
  if (barCount >= 3) return { emoji: "\u{1F948}", label: "Absolute D-Gen", bg: "bg-gray-50", text: "text-gray-600" };
  if (barCount >= 2) return { emoji: "\u{1F949}", label: "D-Gen", bg: "bg-orange-50", text: "text-orange-700" };
  return { emoji: "\u{1F37C}", label: "Be Better", bg: "bg-blue-50", text: "text-blue-600" };
}

export default function ClockInCard({ clockIn, compact, onDelete }: { clockIn: FeedClockIn; compact?: boolean; onDelete?: () => void }) {
  const { user } = useAuth();
  const [cheersCount, setCheersCount] = useState(0);
  const [cheered, setCheered] = useState(false);
  const [comments, setComments] = useState<CommentData[]>([]);
  const [hopOns, setHopOns] = useState<HopOnData[]>([]);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [showHopOn, setShowHopOn] = useState(false);
  const [showTrainList, setShowTrainList] = useState(false);
  const [showBarsList, setShowBarsList] = useState(false);
  const [hopOnSubmitting, setHopOnSubmitting] = useState(false);
  const [activePhoto, setActivePhoto] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [sessionBarIds, setSessionBarIds] = useState<string[]>([]);
  const [sessionDrinks, setSessionDrinks] = useState(0);
  const [sessionPhotos, setSessionPhotos] = useState<string[]>([]);
  const [trainClosed, setTrainClosed] = useState(false);
  const [hopOnPhoto, setHopOnPhoto] = useState<string | null>(null);
  const [hopOnCaption, setHopOnCaption] = useState("");
  const [hopOnDrinks, setHopOnDrinks] = useState(1);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const addPhotoRef = useRef<HTMLInputElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);

  const isOwn = user?.id === clockIn.userId;
  const trainActive = !trainClosed && isTrainActive(clockIn.trainActive, clockIn.timestamp);
  const trainCount = hopOns.length + 1;

  useEffect(() => {
    if (compact) return;
    getCheersCount(clockIn.id).then(setCheersCount);
    getHopOns(clockIn.id).then(setHopOns);
    getComments(clockIn.id).then(setComments);
    if (user) hasUserCheered(clockIn.id, user.id).then(setCheered);
  }, [clockIn.id, user, compact]);

  useEffect(() => {
    async function loadSession() {
      const dayStart = new Date(clockIn.timestamp);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(clockIn.timestamp);
      dayEnd.setHours(23, 59, 59, 999);

      const { data } = await supabase
        .from("clock_ins")
        .select("bar_id, drinks, photo_url")
        .eq("user_id", clockIn.userId)
        .gte("created_at", dayStart.toISOString())
        .lte("created_at", dayEnd.toISOString())
        .order("created_at", { ascending: true });

      if (data && data.length > 0) {
        const seen = new Set<string>();
        const ordered: string[] = [];
        const photos: string[] = [];
        let total = 0;
        data.forEach((r: any) => {
          if (!seen.has(r.bar_id)) { seen.add(r.bar_id); ordered.push(r.bar_id); }
          total += r.drinks || 0;
          if (r.photo_url) photos.push(r.photo_url);
        });
        setSessionBarIds(ordered);
        setSessionDrinks(total);
        setSessionPhotos(photos);
      } else {
        setSessionBarIds([clockIn.barId]);
        setSessionDrinks(clockIn.drinks);
        setSessionPhotos(clockIn.photoUrl ? [clockIn.photoUrl] : []);
      }
    }
    loadSession();
  }, [clockIn.userId, clockIn.timestamp, clockIn.barId, clockIn.drinks, clockIn.photoUrl]);

  const achievement = useMemo(() => getAchievement(sessionBarIds.length), [sessionBarIds.length]);

  // Scroll lightbox to correct slide on open
  useEffect(() => {
    if (lightboxIdx !== null && lightboxRef.current) {
      const el = lightboxRef.current;
      el.scrollTo({ left: lightboxIdx * el.clientWidth, behavior: "instant" as ScrollBehavior });
    }
  }, [lightboxIdx !== null]); // only on open/close

  const handleCheers = async () => {
    if (!user) return;
    const ok = await toggleCheers(clockIn.id, user.id, cheered);
    if (ok) { setCheered(!cheered); setCheersCount((p) => cheered ? p - 1 : p + 1); }
  };

  const handleComment = async () => {
    if (!user || !commentText.trim() || commentSubmitting) return;
    setCommentSubmitting(true);
    const ok = await addComment(clockIn.id, user.id, commentText.trim());
    if (ok) {
      setCommentText("");
      const updated = await getComments(clockIn.id);
      setComments(updated);
    } else {
      toast.error("Failed to post comment", toastStyle);
    }
    setCommentSubmitting(false);
  };

  const loadComments = async () => {
    if (!showComments) {
      const c = await getComments(clockIn.id);
      setComments(c);
    }
    setShowComments((prev) => !prev);
  };

  const handleHopOnPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!user) return;
    const file = e.target.files?.[0];
    if (!file) return;
    setHopOnSubmitting(true);
    const compressed = await compressImage(file);
    const photoUrl = await uploadClockInPhoto(user.id, compressed);
    if (!photoUrl) { toast.error("Photo upload failed", toastStyle); setHopOnSubmitting(false); return; }
    setHopOnPhoto(photoUrl);
    setHopOnSubmitting(false);
  };

  const handleHopOnSubmit = async () => {
    if (!user || !hopOnPhoto || hopOnSubmitting) return;
    setHopOnSubmitting(true);
    const caption = [hopOnCaption, hopOnDrinks > 0 ? `${hopOnDrinks} drink${hopOnDrinks !== 1 ? "s" : ""}` : ""].filter(Boolean).join(" · ");
    const ok = await hopOn(clockIn.id, user.id, hopOnPhoto, caption);
    if (ok) {
      toast.success("Hopped on the train!", toastStyle);
      getHopOns(clockIn.id).then(setHopOns);
      setShowHopOn(false);
      setHopOnPhoto(null);
      setHopOnCaption("");
      setHopOnDrinks(1);
    }
    setHopOnSubmitting(false);
  };

  const handleAddPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!user) return;
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImage(file);
    const url = await uploadClockInPhoto(user.id, compressed);
    if (url) {
      const ok = await hopOn(clockIn.id, user.id, url);
      if (ok) { toast.success("Photo added!", toastStyle); getHopOns(clockIn.id).then(setHopOns); }
    }
  };

  const handleCloseTrain = async () => {
    if (!confirm("Close this train? No one else will be able to hop on.")) return;
    const ok = await closeTrain(clockIn.id, clockIn.userId, clockIn.timestamp);
    if (ok) {
      setTrainClosed(true);
      toast.success("Train closed!", toastStyle);
    } else {
      toast.error("Failed to close train", toastStyle);
    }
  };

  const handleDeletePost = async () => {
    if (!user || user.id !== clockIn.userId) return;
    if (!confirm("Delete this entire session?")) return;
    const ok = await deleteSession(clockIn.userId, clockIn.timestamp);
    if (ok) { toast.success("Session deleted", toastStyle); onDelete?.(); }
  };

  const handleDeleteComment = async (commentId: string) => {
    const ok = await deleteComment(commentId);
    if (ok) setComments((prev) => prev.filter((c) => c.id !== commentId));
  };

  const handleRemoveHopOn = async () => {
    if (!user) return;
    if (!confirm("Leave this train?")) return;
    const ok = await removeHopOn(clockIn.id, user.id);
    if (ok) { toast.success("Left the train", toastStyle); getHopOns(clockIn.id).then(setHopOns); }
  };

  const allPhotos: PhotoSlide[] = [
    ...sessionPhotos.map((url) => ({ url, name: clockIn.userName, avatar: clockIn.userAvatar })),
    ...hopOns.filter((h) => h.photoUrl).map((h) => ({ url: h.photoUrl!, name: h.userName, avatar: h.userAvatar })),
  ];

  const totalSlides = allPhotos.length + (sessionBarIds.length > 0 ? 1 : 0);

  const sessionBars = sessionBarIds.map((id) => bars.find((b) => b.id === id)).filter(Boolean) as (typeof bars)[number][];

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  };

  const canHopOn = user && user.id !== clockIn.userId && !hopOns.find((h) => h.userId === user.id) && trainActive;
  const alreadyHopped = user && hopOns.find((h) => h.userId === user.id);

  if (compact) {
    return (
      <div className="py-3">
        <div className="flex items-center gap-3">
          {clockIn.userAvatar ? (
            <img src={clockIn.userAvatar} alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center text-[13px] font-bold shrink-0">{clockIn.userName.charAt(0)}</div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold truncate">{clockIn.userName}</p>
            <p className="text-[11px] text-[var(--text-tertiary)]">{clockIn.barName} &middot; {timeAgo(clockIn.timestamp)}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-[var(--border-light)] mb-3 overflow-hidden">
      {/* Header */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-start gap-3">
          <Link href={`/user/${clockIn.userId}`}>
            {clockIn.userAvatar ? (
              <img src={clockIn.userAvatar} alt="" className="w-11 h-11 rounded-full object-cover shrink-0" />
            ) : (
              <div className="w-11 h-11 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center text-[15px] font-bold shrink-0">{clockIn.userName.charAt(0)}</div>
            )}
          </Link>
          <div className="flex-1 min-w-0">
            <Link href={`/user/${clockIn.userId}`} className="text-[15px] font-bold">{clockIn.userName}</Link>
            <div className="flex items-center gap-1.5 mt-0.5">
              <p className="text-[12px] text-[var(--text-tertiary)]">{formatTime(clockIn.timestamp)} &middot; {timeAgo(clockIn.timestamp)}</p>
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <MapPin size={12} className="text-[var(--accent)] shrink-0" />
              <Link href={`/bar/${clockIn.barId}`} className="text-[13px] font-semibold text-[var(--accent)]">
                {clockIn.barName}
              </Link>
              {sessionBars.length > 1 && (
                <span className="text-[11px] text-[var(--text-tertiary)]">+{sessionBars.length - 1} more</span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {trainActive && isOwn && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  const { openClockInModal } = require("@/store/useStore").useStore.getState();
                  openClockInModal();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1B8A6B] text-white text-[11px] font-bold rounded-full shadow-lg shadow-[#1B8A6B]/30 active:scale-95 transition-transform"
              >
                <span className="text-[12px]">{"\u{1F682}"}</span>
                Move Train
              </button>
            )}
            {trainActive && !isOwn && (
              <span className="relative flex items-center gap-1.5 px-2.5 py-1 bg-green-50 rounded-full">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                <span className="text-[11px] font-bold text-green-700">{"\u{1F682}"} Live Train</span>
              </span>
            )}
            {!trainActive && (
              <span className={`px-2.5 py-1 ${achievement.bg} ${achievement.text} text-[10px] font-bold rounded-full uppercase tracking-wider`}>
                {achievement.emoji} {achievement.label}
              </span>
            )}
            {isOwn && (
              <button onClick={handleDeletePost} className="p-1.5 rounded-full active:bg-[var(--bg-secondary)]">
                <Trash2 size={13} className="text-[var(--text-tertiary)]" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Caption */}
      {clockIn.caption && (
        <div className="px-4 pb-2">
          <p className="text-[14px] text-[var(--text)] leading-relaxed">{clockIn.caption}</p>
        </div>
      )}

      {/* Stats bar (above photos) */}
      <div className="px-4 py-2.5 flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <span className="text-[13px]">{"\u{1F37A}"}</span>
          <span className="text-[13px] font-bold">{sessionDrinks}</span>
          <span className="text-[11px] text-[var(--text-tertiary)]">{sessionDrinks === 1 ? "drink" : "drinks"}</span>
        </div>
        <button onClick={() => setShowBarsList(!showBarsList)} className="flex items-center gap-1.5 active:opacity-70">
          <MapPin size={13} className="text-[var(--accent)]" />
          <span className="text-[13px] font-bold">{sessionBarIds.length}</span>
          <span className="text-[11px] text-[var(--text-tertiary)]">{sessionBarIds.length === 1 ? "bar" : "bars"}</span>
        </button>
        <button onClick={() => setShowTrainList(!showTrainList)} className="flex items-center gap-1.5 active:opacity-70">
          <span className="text-[13px]">{"\u{1F682}"}</span>
          <span className="text-[13px] font-bold">{trainCount}</span>
          <span className="text-[11px] text-[var(--text-tertiary)]">on train</span>
          {hopOns.length > 0 && (
            <div className="flex -space-x-1.5 ml-0.5">
              {hopOns.slice(0, 3).map((h, i) => (
                h.userAvatar ? (
                  <img key={i} src={h.userAvatar} alt="" className="w-5 h-5 rounded-full border border-white object-cover" />
                ) : (
                  <div key={i} className="w-5 h-5 rounded-full border border-white bg-[var(--bg-secondary)] flex items-center justify-center text-[8px] font-bold">{h.userName.charAt(0)}</div>
                )
              ))}
              {hopOns.length > 3 && (
                <div className="w-5 h-5 rounded-full border border-white bg-[var(--bg-tertiary)] flex items-center justify-center text-[8px] font-bold text-[var(--text-tertiary)]">+{hopOns.length - 3}</div>
              )}
            </div>
          )}
        </button>
      </div>

      {/* Train list (expanded) */}
      {showTrainList && (
        <div className="px-4 pb-3">
          <div className="p-3 bg-[var(--bg-secondary)] rounded-2xl space-y-2">
            <p className="text-[12px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1">{"\u{1F682}"} On the Train</p>
            <div className="flex items-center gap-2.5">
              {clockIn.userAvatar ? (
                <img src={clockIn.userAvatar} alt="" className="w-8 h-8 rounded-full object-cover" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[12px] font-bold">{clockIn.userName.charAt(0)}</div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold truncate">{clockIn.userName}</p>
                <p className="text-[10px] text-[var(--text-tertiary)]">Conductor</p>
              </div>
            </div>
            {hopOns.map((h) => (
              <div key={h.id} className="flex items-center gap-2.5">
                {h.userAvatar ? (
                  <img src={h.userAvatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[12px] font-bold">{h.userName.charAt(0)}</div>
                )}
                <p className="text-[13px] font-semibold truncate flex-1">{h.userName}</p>
                {user?.id === h.userId && (
                  <button onClick={handleRemoveHopOn} className="text-[11px] text-red-400 font-semibold active:opacity-70">Leave</button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bars list (expanded) */}
      {showBarsList && (
        <div className="px-4 pb-3">
          <div className="p-3 bg-[var(--bg-secondary)] rounded-2xl space-y-2">
            <p className="text-[12px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1">{"\u{1F4CD}"} Bars Visited</p>
            {sessionBars.map((bar, i) => (
              <Link key={bar.id} href={`/bar/${bar.id}`} className="flex items-center gap-2.5 active:opacity-70">
                <div className="w-8 h-8 rounded-[10px] bg-[var(--accent-light)] flex items-center justify-center text-[12px] font-bold text-[var(--accent)]">{i + 1}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold truncate">{bar.name}</p>
                  <p className="text-[10px] text-[var(--text-tertiary)]">{bar.neighborhood}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Photos + Route Map carousel */}
      {(allPhotos.length > 0 || sessionBarIds.length > 0) && (
        <div className="relative">
          <div
            ref={carouselRef}
            className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
            onScroll={(e) => { const el = e.currentTarget; setActivePhoto(Math.round(el.scrollLeft / el.clientWidth)); }}
          >
            {allPhotos.map((p, i) => (
              <div key={`photo-${i}`} className="w-full shrink-0 snap-center relative" onClick={() => setLightboxIdx(i)}>
                <img src={p.url} alt="" className="w-full aspect-[4/5] object-cover" />
                {/* Photo owner avatar */}
                <div className="absolute bottom-3 right-3">
                  {p.avatar ? (
                    <img src={p.avatar} alt={p.name} className="w-8 h-8 rounded-full object-cover border-2 border-white shadow-md" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-white/90 border-2 border-white shadow-md flex items-center justify-center text-[11px] font-bold">{p.name.charAt(0)}</div>
                  )}
                </div>
              </div>
            ))}
            {sessionBarIds.length > 0 && (
              <div key="route-map" className="w-full shrink-0 snap-center" onClick={() => setLightboxIdx(allPhotos.length)}>
                <div className="w-full aspect-[4/5] bg-[var(--bg-secondary)]">
                  <RouteMap barIds={sessionBarIds} />
                </div>
              </div>
            )}
          </div>
          {totalSlides > 1 && (
            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 pointer-events-none">
              {Array.from({ length: totalSlides }).map((_, i) => (
                <div key={i} className={`w-1.5 h-1.5 rounded-full transition-colors ${i === activePhoto ? "bg-white" : "bg-white/40"}`} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Fullscreen Lightbox (swipeable) */}
      {lightboxIdx !== null && (
        <div className="fixed inset-0 z-[10000] bg-black" onClick={() => setLightboxIdx(null)}>
          <button className="absolute top-12 right-4 z-10 p-2" onClick={() => setLightboxIdx(null)}>
            <X size={24} className="text-white" />
          </button>
          <div className="absolute top-12 left-4 z-10">
            <span className="text-white/80 text-[13px] font-semibold">{lightboxIdx + 1} / {totalSlides}</span>
          </div>
          {/* Swipeable container */}
          <div
            ref={lightboxRef}
            className="flex h-full overflow-x-auto snap-x snap-mandatory no-scrollbar"
            onClick={(e) => e.stopPropagation()}
            onScroll={(e) => {
              const el = e.currentTarget;
              const idx = Math.round(el.scrollLeft / el.clientWidth);
              if (idx !== lightboxIdx) setLightboxIdx(idx);
            }}
          >
            {allPhotos.map((p, i) => (
              <div key={`lb-${i}`} className="w-full h-full shrink-0 snap-center flex items-center justify-center" onClick={() => setLightboxIdx(null)}>
                <img src={p.url} alt="" className="max-w-full max-h-full object-contain" onClick={(e) => e.stopPropagation()} />
              </div>
            ))}
            {sessionBarIds.length > 0 && (
              <div key="lb-map" className="w-full h-full shrink-0 snap-center flex items-center justify-center p-4" onClick={() => setLightboxIdx(null)}>
                <div className="w-full h-[70vh] rounded-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
                  <RouteMap barIds={sessionBarIds} />
                </div>
              </div>
            )}
          </div>
          {/* Owner badge (only for photo slides) */}
          {lightboxIdx < allPhotos.length && (
            <div className="absolute bottom-8 right-4 z-10 flex items-center gap-2 bg-black/50 rounded-full px-3 py-1.5">
              {allPhotos[lightboxIdx]?.avatar ? (
                <img src={allPhotos[lightboxIdx].avatar!} alt="" className="w-6 h-6 rounded-full object-cover border border-white/50" />
              ) : (
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-bold text-white">{allPhotos[lightboxIdx]?.name.charAt(0)}</div>
              )}
              <span className="text-white text-[12px] font-semibold">{allPhotos[lightboxIdx]?.name}</span>
            </div>
          )}
          {lightboxIdx === allPhotos.length && sessionBarIds.length > 0 && (
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 bg-black/50 rounded-full px-3 py-1.5">
              <MapPin size={14} className="text-white" />
              <span className="text-white text-[12px] font-semibold">Route Map</span>
            </div>
          )}
          {/* Dots */}
          {totalSlides > 1 && (
            <div className="absolute bottom-3 left-0 right-0 z-10 flex justify-center gap-1.5">
              {Array.from({ length: totalSlides }).map((_, i) => (
                <div key={i} className={`w-1.5 h-1.5 rounded-full transition-colors ${i === lightboxIdx ? "bg-white" : "bg-white/40"}`} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Owner actions */}
      {isOwn && trainActive && (
        <div className="px-4 py-3 flex gap-2">
          <button
            onClick={(e) => {
              e.preventDefault();
              const { openClockInModal } = require("@/store/useStore").useStore.getState();
              openClockInModal();
            }}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#1B8A6B] text-white text-[13px] font-bold rounded-full active:opacity-90 shadow-sm"
          >
            <span className="text-[15px]">{"\u{1F682}"}</span> Move Train to Next Bar
          </button>
          <input ref={addPhotoRef} type="file" accept="image/*" capture="environment" onChange={handleAddPhoto} className="hidden" />
          <button
            onClick={() => addPhotoRef.current?.click()}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#1B8A6B] text-white text-[13px] font-bold rounded-full active:opacity-90 shadow-sm"
          >
            <ImagePlus size={16} /> Add Photo
          </button>
        </div>
      )}

      {/* Hop on CTA for other users */}
      {canHopOn && !showHopOn && (
        <div className="px-4 py-3">
          <button
            onClick={() => setShowHopOn(true)}
            className="w-full flex items-center justify-center gap-2.5 py-3.5 bg-[#1B8A6B] text-white text-[15px] font-bold rounded-full active:scale-[0.98] transition-transform shadow-lg shadow-[#1B8A6B]/30"
          >
            <Plus size={20} strokeWidth={2.5} />
            Hop on the train with {clockIn.userName.split(" ")[0]}
          </button>
        </div>
      )}

      {/* Action bar */}
      <div className="px-4 py-2.5 flex items-center gap-5 border-t border-[var(--border-light)]">
        <button onClick={handleCheers} className="flex items-center gap-1.5 active:opacity-70">
          <span className={`text-[16px] ${cheered ? "" : "grayscale opacity-50"}`}>{"\u{1F37B}"}</span>
          <span className={`text-[13px] font-medium ${cheered ? "text-[var(--accent)]" : "text-[var(--text-tertiary)]"}`}>
            {cheersCount > 0 ? cheersCount : "Cheers"}
          </span>
        </button>
        <button onClick={loadComments} className="flex items-center gap-1.5 active:opacity-70">
          <MessageCircle size={15} className="text-[var(--text-tertiary)]" />
          <span className="text-[13px] font-medium text-[var(--text-tertiary)]">
            {comments.length > 0 ? comments.length : "Comment"}
          </span>
        </button>
        {alreadyHopped && (
          <button onClick={handleRemoveHopOn} className="flex items-center gap-1.5 active:opacity-70">
            <Trash2 size={13} className="text-red-400" />
            <span className="text-[13px] font-medium text-red-400">Leave</span>
          </button>
        )}
        {isOwn && trainActive && (
          <button onClick={handleCloseTrain} className="flex items-center gap-1.5 active:opacity-70 ml-auto">
            <X size={13} className="text-red-400" />
            <span className="text-[13px] font-medium text-red-400">End Train</span>
          </button>
        )}
      </div>

      {/* Hop on flow */}
      {showHopOn && (
        <div className="px-4 pb-3">
          <input ref={cameraRef} type="file" accept="image/*" capture="environment" onChange={handleHopOnPhoto} className="hidden" />
          <input ref={galleryRef} type="file" accept="image/*" onChange={handleHopOnPhoto} className="hidden" />
          {!hopOnPhoto ? (
            <div className="p-4 bg-[var(--bg-secondary)] rounded-2xl">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-[14px] font-bold">Hop on {clockIn.userName.split(" ")[0]}&apos;s train!</p>
                  <p className="text-[12px] text-[var(--text-tertiary)]">Snap a photo to join</p>
                </div>
                <button onClick={() => { setShowHopOn(false); setHopOnPhoto(null); }} className="p-1.5 rounded-full active:bg-white/50">
                  <X size={16} className="text-[var(--text-tertiary)]" />
                </button>
              </div>
              <div className="flex gap-2">
                <button onClick={() => cameraRef.current?.click()} disabled={hopOnSubmitting}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#1B8A6B] text-white text-[13px] font-bold rounded-full active:opacity-90">
                  <Camera size={16} /> {hopOnSubmitting ? "Uploading..." : "Take Photo"}
                </button>
                <button onClick={() => galleryRef.current?.click()} disabled={hopOnSubmitting}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#1B8A6B] text-white text-[13px] font-bold rounded-full active:opacity-90">
                  <ImagePlus size={16} /> From Reel
                </button>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-[var(--bg-secondary)] rounded-2xl">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[14px] font-bold">Add details</p>
                <button onClick={() => { setHopOnPhoto(null); setHopOnCaption(""); setHopOnDrinks(1); }} className="text-[12px] text-[var(--accent)] font-semibold active:opacity-70">
                  Retake
                </button>
              </div>
              <div className="flex gap-3 mb-3">
                <img src={hopOnPhoto} alt="" className="w-20 h-20 rounded-xl object-cover shrink-0" />
                <div className="flex-1 space-y-2">
                  <input
                    type="text" value={hopOnCaption} onChange={(e) => setHopOnCaption(e.target.value)}
                    placeholder="Add a caption..." maxLength={100}
                    className="w-full bg-white rounded-xl px-3 py-2 text-[13px] placeholder-[var(--text-tertiary)] focus:outline-none"
                  />
                  <div className="flex items-center gap-3">
                    <span className="text-[13px]">{"\u{1F37A}"}</span>
                    <span className="text-[12px] text-[var(--text-secondary)] font-medium">Drinks</span>
                    <div className="flex items-center gap-2 ml-auto">
                      <button onClick={() => setHopOnDrinks(Math.max(0, hopOnDrinks - 1))} className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-[15px] font-bold active:bg-gray-100">-</button>
                      <span className="text-[14px] font-bold w-5 text-center">{hopOnDrinks}</span>
                      <button onClick={() => setHopOnDrinks(hopOnDrinks + 1)} className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-[15px] font-bold active:bg-gray-100">+</button>
                    </div>
                  </div>
                </div>
              </div>
              <button
                onClick={handleHopOnSubmit} disabled={hopOnSubmitting}
                className="w-full flex items-center justify-center gap-2 py-3 bg-[#1B8A6B] text-white text-[14px] font-bold rounded-full active:opacity-90"
              >
                {hopOnSubmitting ? "Joining..." : `Hop On ${"\u{1F682}"}`}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Comments section */}
      {showComments && (
        <div className="px-4 pb-3 space-y-2">
          {comments.map((c) => (
            <div key={c.id} className="flex items-start gap-2">
              {c.userAvatar ? (
                <img src={c.userAvatar} alt="" className="w-6 h-6 rounded-full object-cover shrink-0 mt-0.5" />
              ) : (
                <div className="w-6 h-6 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center text-[9px] font-bold shrink-0 mt-0.5">{c.userName.charAt(0)}</div>
              )}
              <div className="flex-1">
                <p className="text-[13px]"><span className="font-semibold">{c.userName}</span> {c.text}</p>
                <p className="text-[10px] text-[var(--text-tertiary)]">{timeAgo(new Date(c.createdAt).getTime())}</p>
              </div>
              {user?.id === c.userId && (
                <button onClick={() => handleDeleteComment(c.id)} className="p-1 rounded-full active:bg-[var(--bg-secondary)] shrink-0 mt-0.5">
                  <Trash2 size={11} className="text-[var(--text-tertiary)]" />
                </button>
              )}
            </div>
          ))}
          <div className="flex items-center gap-2 mt-2">
            <input
              type="text" value={commentText} onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment..." maxLength={200}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleComment(); } }}
              className="flex-1 bg-[var(--bg-secondary)] rounded-full px-3.5 py-2 text-[13px] placeholder-[var(--text-tertiary)] focus:outline-none"
            />
            <button onClick={handleComment} disabled={!commentText.trim() || commentSubmitting} className="p-2 rounded-full active:bg-[var(--bg-secondary)]">
              <Send size={15} className={commentText.trim() && !commentSubmitting ? "text-[var(--accent)]" : "text-[var(--text-tertiary)]"} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
