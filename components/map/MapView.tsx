"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { bars, Bar } from "@/data/bars";
import BarBottomSheet from "./BarBottomSheet";
import SearchBar from "./SearchBar";
import FloatingButton from "@/components/ui/FloatingButton";
import { useStore } from "@/store/useStore";

function makePinSvg(letter: string): string {
  return `<svg width="30" height="40" viewBox="0 0 30 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M15 0C6.716 0 0 6.716 0 15c0 11.25 15 25 15 25s15-13.75 15-25C30 6.716 23.284 0 15 0z" fill="#1B8A6B"/>
    <circle cx="15" cy="14" r="7" fill="white"/>
    <text x="15" y="17.5" text-anchor="middle" font-size="11" font-weight="600" fill="#1B8A6B">${letter}</text>
  </svg>`;
}

export default function MapView() {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const callbackRef = useRef<(bar: Bar) => void>(() => {});
  const [selectedBar, setSelectedBar] = useState<Bar | null>(null);
  const [search, setSearch] = useState("");
  const openClockInModal = useStore((s) => s.openClockInModal);

  // Keep the callback ref current without re-running the map effect
  callbackRef.current = (bar: Bar) => {
    setSelectedBar(bar);
    mapRef.current?.flyTo([bar.lat, bar.lng], 15, { duration: 0.5 });
  };

  // Initialize map only once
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
        iconSize: [30, 40],
        iconAnchor: [15, 40],
      });
      const marker = L.marker([bar.lat, bar.lng], { icon }).addTo(map);
      marker.on("click", (e) => {
        L.DomEvent.stopPropagation(e);
        callbackRef.current(bar);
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

  // Filter markers by search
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
      <FloatingButton onClick={() => openClockInModal()} />
      <BarBottomSheet
        bar={selectedBar}
        onClose={() => setSelectedBar(null)}
        onClockIn={(id) => openClockInModal(id)}
      />
    </div>
  );
}
