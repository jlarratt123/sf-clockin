"use client";

import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { Settings, Bell, Moon, LogOut, ChevronRight, Trash2 } from "lucide-react";

export default function ProfilePage() {
  const { user, profile, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.replace("/login");
  };

  const displayName = profile?.display_name || user?.user_metadata?.full_name || "User";
  const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url;
  const email = user?.email || "";

  return (
    <div className="flex-1 overflow-y-auto bg-[var(--bg)]">
      <div className="px-5 pt-14 pb-8 space-y-6">
        <div className="text-center">
          {avatarUrl ? (
            <img src={avatarUrl} alt="" className="w-20 h-20 rounded-full mx-auto object-cover" />
          ) : (
            <div className="w-20 h-20 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center text-4xl mx-auto">
              {displayName.charAt(0)}
            </div>
          )}
          <h1 className="text-[22px] font-bold mt-3">{displayName}</h1>
          <p className="text-[13px] text-[var(--text-tertiary)]">{email}</p>
        </div>

        <div className="bg-[var(--bg-secondary)] rounded-2xl overflow-hidden">
          {[
            { icon: Settings, label: "Settings", desc: "App preferences" },
            { icon: Bell, label: "Notifications", desc: "Push & in-app" },
            { icon: Moon, label: "Dark Mode", desc: "Coming soon" },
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

        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3.5 px-4 py-3.5 bg-[var(--bg-secondary)] rounded-2xl active:bg-[var(--bg-tertiary)] transition-colors"
        >
          <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center">
            <LogOut size={17} className="text-red-500" />
          </div>
          <div className="text-left flex-1">
            <p className="text-[14px] font-medium text-red-500">Sign Out</p>
          </div>
        </button>

        <button
          className="w-full flex items-center gap-3.5 px-4 py-3.5 bg-[var(--bg-secondary)] rounded-2xl active:bg-[var(--bg-tertiary)] transition-colors"
        >
          <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center">
            <Trash2 size={17} className="text-red-500" />
          </div>
          <div className="text-left flex-1">
            <p className="text-[14px] font-medium text-red-500">Delete Account</p>
            <p className="text-[12px] text-[var(--text-tertiary)]">Permanently remove your data</p>
          </div>
        </button>

        <p className="text-center text-[11px] text-[var(--text-tertiary)]">SF Clock-In v1.0</p>
      </div>
    </div>
  );
}
