"use client";

import { Plus } from "lucide-react";

export default function FloatingButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="absolute bottom-6 right-4 z-40 w-13 h-13 rounded-full bg-[var(--accent)] text-white flex items-center justify-center shadow-lg shadow-[var(--accent)]/20 active:scale-90 transition-transform"
      style={{ width: 52, height: 52 }}
    >
      <Plus size={24} strokeWidth={2.5} />
    </button>
  );
}
