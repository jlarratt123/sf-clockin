"use client";

import { Bar } from "@/data/bars";
import Tag from "@/components/ui/Tag";
import { MapPin, Clock, Phone, Globe, Sun } from "lucide-react";

export default function BarHeader({ bar }: { bar: Bar }) {
  return (
    <div>
      <div className="w-16 h-16 rounded-[18px] bg-[var(--accent-light)] flex items-center justify-center text-2xl font-bold text-[var(--accent)] mb-3">
        {bar.name.charAt(0)}
      </div>
      <h1 className="text-[24px] font-bold tracking-tight">{bar.name}</h1>
      <div className="flex items-center gap-1.5 mt-1 text-[var(--text-secondary)]">
        <MapPin size={13} />
        <span className="text-[13px]">{bar.address} · {bar.neighborhood}</span>
      </div>
      {bar.description && (
        <p className="text-[13px] text-[var(--text-secondary)] mt-2 leading-relaxed">{bar.description}</p>
      )}
      <div className="flex flex-wrap gap-1.5 mt-3">
        {bar.tags.map((t) => <Tag key={t} label={t} size="md" />)}
      </div>
      <div className="mt-4 space-y-2">
        {bar.hours && (
          <div className="flex items-center gap-2 text-[13px] text-[var(--text-secondary)]">
            <Clock size={13} className="text-[var(--text-tertiary)] shrink-0" />
            <span className="truncate">{bar.hours}</span>
          </div>
        )}
        {bar.phone && (
          <div className="flex items-center gap-2 text-[13px]">
            <Phone size={13} className="text-[var(--text-tertiary)] shrink-0" />
            <a href={`tel:${bar.phone}`} className="text-[var(--accent)]">{bar.phone}</a>
          </div>
        )}
        {bar.website && (
          <div className="flex items-center gap-2 text-[13px]">
            <Globe size={13} className="text-[var(--text-tertiary)] shrink-0" />
            <a href={bar.website} target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] truncate">{bar.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a>
          </div>
        )}
        {bar.outdoor && (
          <div className="flex items-center gap-2 text-[13px] text-[var(--text-secondary)]">
            <Sun size={13} className="text-[var(--warm)] shrink-0" />
            <span>Outdoor seating</span>
          </div>
        )}
        {bar.happyHours && (
          <div className="flex items-center gap-2 text-[13px] text-[var(--text-secondary)]">
            <span className="text-sm">🍺</span>
            <span>Happy hours: {bar.happyHours}</span>
          </div>
        )}
      </div>
    </div>
  );
}
