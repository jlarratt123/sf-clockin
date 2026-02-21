"use client";

import { useState, useEffect, useRef } from "react";
import { useStore } from "@/store/useStore";
import { useAuth } from "@/lib/auth-context";
import { bars } from "@/data/bars";
import { insertClockIn, fetchFriends } from "@/lib/queries";
import { uploadClockInPhoto, compressImage } from "@/lib/photos";
import Modal from "@/components/ui/Modal";
import toast from "react-hot-toast";
import { Search, Minus, Plus, Check, Camera, X } from "lucide-react";

export default function ClockInModal() {
  const { clockInModalOpen, preselectedBarId, closeClockInModal } = useStore();
  const { user } = useAuth();
  const [barId, setBarId] = useState<string | null>(null);
  const [companions, setCompanions] = useState<string[]>([]);
  const [drinks, setDrinks] = useState(1);
  const [caption, setCaption] = useState("");
  const [barSearch, setBarSearch] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [friends, setFriends] = useState<{ id: string; name: string; avatar: string | null }[]>([]);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (clockInModalOpen) {
      setBarId(preselectedBarId);
      setCompanions([]);
      setDrinks(1);
      setCaption("");
      setBarSearch("");
      setPhoto(null);
      setPhotoPreview(null);
      if (user) fetchFriends(user.id).then(setFriends);
    }
  }, [clockInModalOpen, preselectedBarId, user]);

  const filtered = bars.filter((b) => b.name.toLowerCase().includes(barSearch.toLowerCase()));
  const bar = bars.find((b) => b.id === barId);

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImage(file);
    setPhoto(compressed);
    setPhotoPreview(URL.createObjectURL(compressed));
  };

  const submit = async () => {
    if (!barId || !bar || !user) return;
    setSubmitting(true);

    let photoUrl: string | undefined;
    if (photo) {
      const url = await uploadClockInPhoto(user.id, photo);
      if (url) photoUrl = url;
    }

    const id = await insertClockIn(user.id, barId, drinks, caption, companions, photoUrl);
    setSubmitting(false);
    if (id) {
      closeClockInModal();
      toast.success("Clocked in!", {
        style: { background: "#fff", color: "#1A1A1A", borderRadius: "100px", fontSize: "14px", fontWeight: "600", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" },
        iconTheme: { primary: "#1B8A6B", secondary: "#fff" },
      });
    } else {
      toast.error("Failed to clock in");
    }
  };

  return (
    <Modal open={clockInModalOpen} onClose={closeClockInModal} title="Clock In">
      <div className="space-y-6">
        <div>
          <p className="text-[11px] text-[var(--text-tertiary)] font-medium uppercase tracking-wider mb-2">Where are you?</p>
          {bar ? (
            <div className="flex items-center justify-between bg-[var(--accent-light)] rounded-2xl px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[var(--accent)]/10 flex items-center justify-center text-[13px] font-bold text-[var(--accent)]">{bar.name.charAt(0)}</div>
                <div>
                  <p className="text-[14px] font-semibold">{bar.name}</p>
                  <p className="text-[12px] text-[var(--text-tertiary)]">{bar.neighborhood}</p>
                </div>
              </div>
              <button onClick={() => setBarId(null)} className="text-[12px] text-[var(--accent)] font-semibold">Change</button>
            </div>
          ) : (
            <>
              <div className="relative mb-2">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" />
                <input type="text" placeholder="Search bars..." value={barSearch} onChange={(e) => setBarSearch(e.target.value)}
                  className="w-full bg-[var(--bg-secondary)] rounded-full pl-9 pr-4 py-2.5 text-[14px] placeholder-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20" />
              </div>
              <div className="max-h-36 overflow-y-auto">
                {filtered.map((b) => (
                  <button key={b.id} onClick={() => setBarId(b.id)} className="w-full text-left px-3 py-2.5 rounded-xl active:bg-[var(--bg-secondary)] transition-colors">
                    <p className="text-[14px] font-medium">{b.name}</p>
                    <p className="text-[12px] text-[var(--text-tertiary)]">{b.neighborhood}</p>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {friends.length > 0 && (
          <div>
            <p className="text-[11px] text-[var(--text-tertiary)] font-medium uppercase tracking-wider mb-2">Who&apos;s with you?</p>
            <div className="flex flex-wrap gap-2">
              {friends.map((f) => {
                const on = companions.includes(f.id);
                return (
                  <button key={f.id} onClick={() => setCompanions((p) => on ? p.filter((x) => x !== f.id) : [...p, f.id])}
                    className={`flex items-center gap-1.5 pl-2.5 pr-3 py-2 rounded-full text-[13px] font-medium transition-all ${on ? "bg-[var(--accent)] text-white" : "bg-[var(--bg-secondary)] text-[var(--text-secondary)]"}`}>
                    {f.avatar ? (
                      <img src={f.avatar} alt="" className="w-5 h-5 rounded-full" />
                    ) : (
                      <span className="w-5 h-5 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center text-[10px]">{f.name.charAt(0)}</span>
                    )}
                    <span>{f.name}</span>{on && <Check size={12} />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <p className="text-[11px] text-[var(--text-tertiary)] font-medium uppercase tracking-wider mb-2">How many drinks?</p>
          <div className="flex items-center gap-5">
            <button onClick={() => setDrinks(Math.max(1, drinks - 1))} className="w-10 h-10 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center active:bg-[var(--bg-tertiary)]"><Minus size={16} /></button>
            <div className="text-center">
              <span className="text-[28px] font-bold">{drinks}</span>
              <p className="text-[10px] text-[var(--text-tertiary)]">{drinks === 1 ? "drink" : "drinks"}</p>
            </div>
            <button onClick={() => setDrinks(Math.min(10, drinks + 1))} className="w-10 h-10 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center active:bg-[var(--bg-tertiary)]"><Plus size={16} /></button>
          </div>
        </div>

        <div>
          <p className="text-[11px] text-[var(--text-tertiary)] font-medium uppercase tracking-wider mb-2">Caption (optional)</p>
          <input type="text" placeholder="What's the vibe?" value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={100}
            className="w-full bg-[var(--bg-secondary)] rounded-full px-4 py-2.5 text-[14px] placeholder-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20" />
        </div>

        <div>
          <p className="text-[11px] text-[var(--text-tertiary)] font-medium uppercase tracking-wider mb-2">Photo (optional)</p>
          <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handlePhoto} className="hidden" />
          {photoPreview ? (
            <div className="relative inline-block">
              <img src={photoPreview} alt="" className="w-20 h-20 rounded-2xl object-cover" />
              <button onClick={() => { setPhoto(null); setPhotoPreview(null); }} className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-black/70 flex items-center justify-center">
                <X size={12} className="text-white" />
              </button>
            </div>
          ) : (
            <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 px-4 py-2.5 bg-[var(--bg-secondary)] rounded-full text-[13px] font-medium text-[var(--text-secondary)] active:bg-[var(--bg-tertiary)]">
              <Camera size={15} /> Add Photo
            </button>
          )}
        </div>

        <button onClick={submit} disabled={!barId || submitting}
          className={`w-full py-3.5 rounded-full font-semibold text-[15px] transition-all ${barId && !submitting ? "bg-[var(--accent)] text-white active:opacity-90" : "bg-[var(--bg-secondary)] text-[var(--text-tertiary)] cursor-not-allowed"}`}>
          {submitting ? "Clocking in..." : "Clock In"}
        </button>
      </div>
    </Modal>
  );
}
