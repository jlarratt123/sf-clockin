"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Users, LogOut, ChevronRight, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const { user, profile, session, signOut } = useAuth();
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    router.replace("/login");
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure? This permanently deletes all your data and cannot be undone.")) return;
    if (!confirm("Really delete your account? This is irreversible.")) return;
    setDeleting(true);
    try {
      const res = await fetch("/api/delete-account", {
        method: "POST",
        headers: { Authorization: `Bearer ${session?.access_token}` },
      });
      if (res.ok) {
        await signOut();
        router.replace("/login");
      } else {
        toast.error("Failed to delete account");
      }
    } catch {
      toast.error("Failed to delete account");
    }
    setDeleting(false);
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

        <Link href="/friends" className="w-full flex items-center gap-3.5 px-4 py-3.5 bg-[var(--bg-secondary)] rounded-2xl active:bg-[var(--bg-tertiary)] transition-colors">
          <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center">
            <Users size={17} className="text-[var(--text-secondary)]" />
          </div>
          <div className="text-left flex-1">
            <p className="text-[14px] font-medium">Friends</p>
            <p className="text-[12px] text-[var(--text-tertiary)]">Manage friends & requests</p>
          </div>
          <ChevronRight size={14} className="text-[var(--text-tertiary)]" />
        </Link>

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
          onClick={handleDelete}
          disabled={deleting}
          className="w-full flex items-center gap-3.5 px-4 py-3.5 bg-[var(--bg-secondary)] rounded-2xl active:bg-[var(--bg-tertiary)] transition-colors"
        >
          <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center">
            <Trash2 size={17} className="text-red-500" />
          </div>
          <div className="text-left flex-1">
            <p className="text-[14px] font-medium text-red-500">{deleting ? "Deleting..." : "Delete Account"}</p>
            <p className="text-[12px] text-[var(--text-tertiary)]">Permanently remove your data</p>
          </div>
        </button>

        <p className="text-center text-[11px] text-[var(--text-tertiary)]">SF Clock-In v1.0</p>
      </div>
    </div>
  );
}
