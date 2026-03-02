"use client";

import { usePathname } from "next/navigation";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import BottomNav from "./BottomNav";
import OfflineBanner from "./OfflineBanner";
import ClockInModal from "@/components/clockin/ClockInModal";
import { Toaster } from "react-hot-toast";
import { ReactNode, useEffect } from "react";
import { useStore } from "@/store/useStore";

const publicRoutes = ["/login", "/", "/terms", "/privacy", "/auth/callback"];

function SplashScreen() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-[var(--bg)]">
      <div className="animate-pulse">
        <img src="/logo.png" alt="SF Clock-In" className="w-40 h-40 object-contain" />
      </div>
    </div>
  );
}

function AuthenticatedApp({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const loadActiveSession = useStore((s) => s.loadActiveSession);
  const clockInModalOpen = useStore((s) => s.clockInModalOpen);

  useEffect(() => {
    if (user) loadActiveSession(user.id);
  }, [user]);

  useEffect(() => {
    if (!clockInModalOpen && user) loadActiveSession(user.id);
  }, [clockInModalOpen]);

  const isPublic = publicRoutes.includes(pathname);
  const showNav = !publicRoutes.includes(pathname);

  if (loading) return <SplashScreen />;

  if (!user && !isPublic) {
    if (typeof window !== "undefined") window.location.href = "/login";
    return <SplashScreen />;
  }

  return (
    <>
      <OfflineBanner />
      <div className="flex-1 overflow-hidden relative flex flex-col">
        {children}
      </div>
      {showNav && <BottomNav />}
      <div id="sheet-root" className="absolute inset-0 pointer-events-none" style={{ zIndex: 9998 }} />
      <ClockInModal />
      <Toaster position="top-center" containerStyle={{ top: 50 }} />
    </>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <AuthenticatedApp>{children}</AuthenticatedApp>
    </AuthProvider>
  );
}
