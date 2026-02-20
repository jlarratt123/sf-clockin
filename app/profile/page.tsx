"use client";

import { currentUser } from "@/data/users";
import { useStore } from "@/store/useStore";
import { Settings, Bell, Moon, LogOut, ChevronRight } from "lucide-react";

export default function ProfilePage() {
  const clockIns = useStore((s) => s.clockIns);
  const my = clockIns.filter((c) => c.userId === currentUser.id);

  return (
    <div className="flex-1 overflow-y-auto bg-[var(--bg)]">
      <div className="px-5 pt-14 pb-8 space-y-6">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center text-4xl mx-auto">{currentUser.avatar}</div>
          <h1 className="text-[22px] font-bold mt-3">{currentUser.name}</h1>
          <p className="text-[13px] text-[var(--text-tertiary)]">SF D-gen since 2024</p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { v: my.length, l: "Clock-ins" },
            { v: new Set(my.map((c) => c.barId)).size, l: "Bars" },
            { v: new Set(my.flatMap((c) => c.dgenIds)).size, l: "D-gens" },
          ].map((s) => (
            <div key={s.l} className="bg-[var(--bg-secondary)] rounded-2xl p-3 text-center">
              <p className="text-[20px] font-bold">{s.v}</p>
              <p className="text-[10px] text-[var(--text-tertiary)] font-medium uppercase tracking-wider">{s.l}</p>
            </div>
          ))}
        </div>

        <div className="bg-[var(--bg-secondary)] rounded-2xl overflow-hidden">
          {[
            { icon: Settings, label: "Settings", desc: "App preferences" },
            { icon: Bell, label: "Notifications", desc: "Push & in-app" },
            { icon: Moon, label: "Dark Mode", desc: "Coming soon" },
            { icon: LogOut, label: "Sign Out", desc: "See you tonight" },
          ].map((item, i, arr) => {
            const Icon = item.icon;
            return (
              <button key={item.label} className={`w-full flex items-center gap-3.5 px-4 py-3.5 active:bg-[var(--bg-tertiary)] transition-colors ${i < arr.length - 1 ? "border-b border-[var(--border-light)]" : ""}`}>
                <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center">
                  <Icon size={17} className="text-[var(--text-secondary)]" />
                </div>
                <div className="text-left flex-1">
                  <p className="text-[14px] font-medium">{item.label}</p>
                  <p className="text-[12px] text-[var(--text-tertiary)]">{item.desc}</p>
                </div>
                <ChevronRight size={14} className="text-[var(--text-tertiary)]" />
              </button>
            );
          })}
        </div>
        <p className="text-center text-[11px] text-[var(--text-tertiary)]">SF Clock-In v0.1</p>
      </div>
    </div>
  );
}
