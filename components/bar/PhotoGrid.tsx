"use client";

import { Bar } from "@/data/bars";

const placeholders = ["bg-amber-50", "bg-emerald-50", "bg-sky-50", "bg-rose-50", "bg-violet-50", "bg-orange-50"];

export default function PhotoGrid({ bar }: { bar: Bar }) {
  const hasPhotos = bar.photos.length > 0;

  if (hasPhotos) {
    return (
      <div>
        <p className="text-[11px] text-[var(--text-tertiary)] font-medium uppercase tracking-wider mb-2.5">Photos</p>
        <div className="grid grid-cols-3 gap-2">
          {bar.photos.map((url, i) => (
            <div key={i} className="aspect-square rounded-xl overflow-hidden bg-[var(--bg-secondary)]">
              <img src={url} alt={`${bar.name} photo ${i + 1}`} className="w-full h-full object-cover" loading="lazy" />
            </div>
          ))}
          {bar.photos.length < 6 && placeholders.slice(bar.photos.length).map((c, i) => (
            <div key={`p-${i}`} className={`aspect-square rounded-xl ${c} flex items-center justify-center`}>
              <span className="text-lg opacity-30">📸</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="text-[11px] text-[var(--text-tertiary)] font-medium uppercase tracking-wider mb-2.5">Photos</p>
      <div className="grid grid-cols-3 gap-2">
        {placeholders.map((c, i) => (
          <div key={i} className={`aspect-square rounded-xl ${c} flex items-center justify-center text-[var(--text-tertiary)] text-lg font-semibold`}>
            {i === 0 ? "📸" : bar.name.charAt(0)}
          </div>
        ))}
      </div>
    </div>
  );
}
