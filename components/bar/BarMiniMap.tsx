"use client";

import { useEffect, useRef } from "react";
import { Bar } from "@/data/bars";
import L from "leaflet";

export default function BarMiniMap({ bar }: { bar: Bar }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    const map = L.map(mapRef.current, {
      center: [bar.lat, bar.lng],
      zoom: 16,
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      touchZoom: false,
      doubleClickZoom: false,
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
      maxZoom: 19,
    }).addTo(map);

    const icon = L.divIcon({
      className: "",
      html: `<div style="width:32px;height:32px;background:#1B8A6B;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center">
        <span style="color:white;font-weight:bold;font-size:14px">${bar.name.charAt(0)}</span>
      </div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    L.marker([bar.lat, bar.lng], { icon }).addTo(map);

    mapInstance.current = map;

    return () => {
      map.remove();
      mapInstance.current = null;
    };
  }, [bar]);

  const mapsUrl = bar.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${bar.lat},${bar.lng}`;

  return (
    <div>
      <p className="text-[11px] text-[var(--text-tertiary)] font-medium uppercase tracking-wider mb-2.5">Location</p>
      <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
        <div ref={mapRef} className="w-full h-36 rounded-2xl overflow-hidden" />
      </a>
    </div>
  );
}
