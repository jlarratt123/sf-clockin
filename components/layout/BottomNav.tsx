"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Map, Beer, Rss, Flame, User } from "lucide-react";

const tabs = [
  { href: "/map", label: "Map", icon: Map },
  { href: "/bars", label: "Bars", icon: Beer },
  { href: "/feed", label: "Feed", icon: Rss },
  { href: "/streaks", label: "Streaks", icon: Flame },
  { href: "/profile", label: "Profile", icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="flex-shrink-0 bg-white border-t border-[var(--border)]">
      <div className="flex items-center justify-around px-2 pt-2 pb-[env(safe-area-inset-bottom,8px)]">
        {tabs.map((tab) => {
          const active =
            pathname === tab.href ||
            pathname.startsWith(tab.href + "/") ||
            (tab.href === "/bars" && pathname.startsWith("/bar/"));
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
