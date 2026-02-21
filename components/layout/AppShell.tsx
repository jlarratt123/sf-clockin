"use client";

import { usePathname } from "next/navigation";
import { AuthProvider } from "@/lib/auth-context";
import BottomNav from "./BottomNav";
import OfflineBanner from "./OfflineBanner";
import ClockInModal from "@/components/clockin/ClockInModal";
import { Toaster } from "react-hot-toast";
import { ReactNode } from "react";

const noNavRoutes = ["/login", "/"];

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const showNav = !noNavRoutes.includes(pathname);

  return (
    <AuthProvider>
      <OfflineBanner />
      <div className="flex-1 overflow-hidden relative flex flex-col">
        {children}
      </div>
      {showNav && <BottomNav />}
      <div id="sheet-root" className="absolute inset-0 pointer-events-none" style={{ zIndex: 9998 }} />
      <ClockInModal />
      <Toaster position="top-center" containerStyle={{ top: 50 }} />
    </AuthProvider>
  );
}
