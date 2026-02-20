"use client";

import dynamic from "next/dynamic";

const MapView = dynamic(() => import("@/components/map/MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex-1 flex items-center justify-center bg-[var(--bg-secondary)]">
      <div className="text-center">
        <p className="text-2xl mb-2">🗺️</p>
        <p className="text-sm text-[var(--text-tertiary)]">Loading map...</p>
      </div>
    </div>
  ),
});

export default function MapPage() {
  return <MapView />;
}
