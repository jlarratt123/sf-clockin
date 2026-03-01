"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Rss, MapPin, Trophy, User, Plus } from "lucide-react";
import { useStore } from "@/store/useStore";

const tabs = [
  { href: "/feed", label: "Feed", icon: Rss },
  { href: "/bars", label: "Bars", icon: MapPin },
  { href: "__clockin__", label: "Next Bar", icon: Plus },
  { href: "/leaderboards", label: "Leaders", icon: Trophy },
  { href: "/profile", label: "Profile", icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();
  const openClockInModal = useStore((s) => s.openClockInModal);

  return (
    <nav className="flex-shrink-0 bg-white border-t border-[var(--border)]">
      <div className="flex items-center justify-around px-2 pt-2 pb-[env(safe-area-inset-bottom,8px)]">
        {tabs.map((tab) => {
          if (tab.href === "__clockin__") {
            return (
              <button
                key="clockin"
                onClick={() => openClockInModal()}
                className="flex flex-col items-center gap-0.5 px-3 py-1"
              >
                <div className="w-11 h-11 -mt-5 rounded-full bg-[#1B8A6B] flex items-center justify-center shadow-lg shadow-[#1B8A6B]/30 border-[3px] border-white">
                  <Plus size={22} strokeWidth={2.5} className="text-white" />
                </div>
              </button>
            );
          }

          const active =
            pathname === tab.href ||
            pathname.startsWith(tab.href + "/") ||
            (tab.href === "/bars" && (pathname.startsWith("/bar/") || pathname === "/map"));
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 transition-colors ${
                active ? "text-[var(--accent)]" : "text-[var(--text-tertiary)]"
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2.2 : 1.6} />
              <span className={`text-[10px] tracking-wide ${active ? "font-semibold" : "font-medium"}`}>
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
