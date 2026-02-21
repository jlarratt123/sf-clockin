"use client";

import { Bar } from "@/data/bars";
import Tag from "@/components/ui/Tag";
import { MapPin, Clock, Phone, Globe, Sun, Navigation } from "lucide-react";

export default function BarHeader({ bar }: { bar: Bar }) {
  const hasPhotos = bar.photos.length > 0;
  const priceLabel = bar.price || null;

  return (
    <div>
      {/* Hero photo */}
      {hasPhotos && (
        <div className="relative -mx-5 -mt-5 mb-4">
          <div className="w-full h-52 overflow-hidden">
            <img src={bar.photos[0]} alt={bar.name} className="w-full h-full object-cover" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        </div>
      )}

      {/* Name + price */}
      <div className="flex items-start justify-between">
        <h1 className="text-[24px] font-bold tracking-tight">{bar.name}</h1>
        {priceLabel && (
          <span className="text-[14px] font-semibold text-[var(--text-secondary)] mt-1">{priceLabel}</span>
        )}
      </div>

      {/* Address */}
      <div className="flex items-center gap-1.5 mt-1 text-[var(--text-secondary)]">
        <MapPin size={13} />
        <span className="text-[13px]">{bar.address !== "null" ? bar.address : ""}{bar.address !== "null" ? " · " : ""}{bar.neighborhood}</span>
      </div>

      {/* Description */}
      {bar.description && (
        <p className="text-[14px] text-[var(--text-secondary)] mt-3 leading-relaxed">{bar.description}</p>
      )}

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mt-3">
        {bar.tags.map((t) => <Tag key={t} label={t} size="md" />)}
        {bar.outdoor && <Tag label="outdoor" size="md" />}
      </div>

      {/* Info rows */}
      <div className="mt-4 space-y-2.5">
        {bar.hours && (
          <div className="flex items-center gap-2.5 text-[13px] text-[var(--text-secondary)]">
            <Clock size={14} className="text-[var(--text-tertiary)] shrink-0" />
            <span className="truncate">{bar.hours}</span>
          </div>
        )}
        {bar.phone && (
          <div className="flex items-center gap-2.5 text-[13px]">
            <Phone size={14} className="text-[var(--text-tertiary)] shrink-0" />
            <a href={`tel:${bar.phone}`} className="text-[var(--accent)]">{bar.phone}</a>
          </div>
        )}
        {bar.website && (
          <div className="flex items-center gap-2.5 text-[13px]">
            <Globe size={14} className="text-[var(--text-tertiary)] shrink-0" />
            <a href={bar.website} target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] truncate">
              {bar.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
            </a>
          </div>
        )}
        {bar.googleMapsUrl && (
          <div className="flex items-center gap-2.5 text-[13px]">
            <Navigation size={14} className="text-[var(--text-tertiary)] shrink-0" />
            <a href={bar.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--accent)]">
              Open in Google Maps
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
