"use client";

import { Search } from "lucide-react";

export default function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="absolute top-3 left-3 right-3 z-[30]">
      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" />
        <input
          type="text"
          placeholder="Search bars..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-white/95 backdrop-blur-lg rounded-full pl-10 pr-4 py-2.5 text-[14px] placeholder-[var(--text-tertiary)] focus:outline-none shadow-md shadow-black/[0.06] ring-1 ring-black/[0.04]"
        />
      </div>
    </div>
  );
}
