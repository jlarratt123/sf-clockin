"use client";

import { ReactNode, useEffect } from "react";
import { X } from "lucide-react";

export default function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  return (
    <div className="absolute inset-0 z-[60] flex flex-col fade-in">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative mt-12 mx-3 flex-1 bg-white rounded-t-[24px] flex flex-col overflow-hidden modal-enter shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <h2 className="text-[17px] font-semibold">{title}</h2>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-[var(--bg-secondary)] active:bg-[var(--bg-tertiary)] transition-colors">
            <X size={18} className="text-[var(--text-tertiary)]" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
      </div>
    </div>
  );
}
