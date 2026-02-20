"use client";

import { ReactNode, useEffect } from "react";
import { createPortal } from "react-dom";

export default function BottomSheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  const portalTarget = typeof document !== "undefined"
    ? document.getElementById("sheet-root") || document.body
    : null;
  if (!portalTarget) return null;

  return createPortal(
    <div className="absolute inset-0 z-[9999] flex flex-col justify-end fade-in" style={{ pointerEvents: "auto" }}>
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-white rounded-t-[20px] sheet-enter shadow-[0_-4px_30px_rgba(0,0,0,0.08)]" style={{ maxHeight: "60%" }}>
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-9 h-1 rounded-full bg-[var(--bg-tertiary)]" />
        </div>
        <div className="overflow-y-auto px-5 pb-8 pt-1">{children}</div>
      </div>
    </div>,
    portalTarget
  );
}
