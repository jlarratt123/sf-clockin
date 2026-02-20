"use client";

import { ReactNode } from "react";

export default function MobileFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex items-center justify-center md:bg-[#E8E8ED]">
      <div className="relative w-full h-[100dvh] bg-white overflow-hidden md:max-w-[390px] md:max-h-[844px] md:h-[844px] md:rounded-[48px] md:shadow-[0_20px_60px_rgba(0,0,0,0.12)] md:ring-1 md:ring-black/[0.04]">
        <div className="w-full h-full overflow-hidden flex flex-col">
          {children}
        </div>
      </div>
    </div>
  );
}
