"use client";

import { Bar } from "@/data/bars";

export default function PhotoGrid({ bar }: { bar: Bar }) {
  if (bar.photos.length <= 1) return null;

  return (
    <div>
      <p className="text-[11px] text-[var(--text-tertiary)] font-medium uppercase tracking-wider mb-2.5">Photos</p>
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5 pb-1">
        {bar.photos.slice(1).map((url, i) => (
          <div key={i} className="w-40 h-28 shrink-0 rounded-xl overflow-hidden bg-[var(--bg-secondary)]">
            <img src={url} alt={`${bar.name} photo ${i + 2}`} className="w-full h-full object-cover" loading="lazy" />
          </div>
        ))}
      </div>
    </div>
  );
}
