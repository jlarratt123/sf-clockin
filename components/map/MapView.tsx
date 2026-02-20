"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { bars } from "@/data/bars";
import SearchBar from "./SearchBar";

function makePinSvg(letter: string): string {
  return `<svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 22 14 22s14-11.5 14-22C28 6.268 21.732 0 14 0z" fill="#1B8A6B"/>
    <circle cx="14" cy="13" r="6" fill="white"/>
    <text x="14" y="16" text-anchor="middle" font-size="10" font-weight="600" fill="#1B8A6B">${letter}</text>
  </svg>`;
}

export default function MapView() {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const routerRef = useRef<ReturnType<typeof useRouter> | null>(null);
  const [search, setSearch] = useState("");
  const router = useRouter();
  routerRef.current = router;

  useEffect(() => {
    if (mapRef.current || !containerRef.current) return;

    const map = L.map(containerRef.current, {
      center: [37.7749, -122.4194],
      zoom: 13,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; OSM &copy; CARTO',
      subdomains: "abcd",
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    bars.forEach((bar) => {
      const icon = L.divIcon({
        className: "leaflet-bar-pin",
        html: makePinSvg(bar.name.charAt(0)),
        iconSize: [28, 36],
        iconAnchor: [14, 36],
      });
      const marker = L.marker([bar.lat, bar.lng], { icon }).addTo(map);
      marker.on("click", () => {
        routerRef.current?.push(`/bar/${bar.id}`);
      });
      markersRef.current.set(bar.id, marker);
    });

    setTimeout(() => map.invalidateSize(), 100);

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current.clear();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    markersRef.current.forEach((marker, id) => {
      const bar = bars.find((b) => b.id === id);
      if (!bar) return;
      marker.setOpacity(!q || bar.name.toLowerCase().includes(q) ? 1 : 0.15);
    });
  }, [search]);

  return (
    <div className="relative flex-1">
      <SearchBar value={search} onChange={setSearch} />
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}
