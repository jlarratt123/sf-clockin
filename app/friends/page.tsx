"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  searchUsers,
  sendFriendRequest,
  acceptFriendRequest,
  declineFriendRequest,
  removeFriend,
  getFriends,
  getPendingRequests,
  FriendProfile,
  FriendRequest,
} from "@/lib/friends";
import { ArrowLeft, Search, UserPlus, Check, X, UserMinus } from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

const toastStyle = {
  style: { background: "#fff", color: "#1A1A1A", borderRadius: "100px", fontSize: "14px", fontWeight: "600", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" },
  iconTheme: { primary: "#1B8A6B", secondary: "#fff" } as const,
};

export default function FriendsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<"friends" | "requests" | "search">("friends");
  const [friends, setFriends] = useState<FriendProfile[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [searchResults, setSearchResults] = useState<FriendProfile[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [sentIds, setSentIds] = useState<Set<string>>(new Set());

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    const [f, r] = await Promise.all([getFriends(user.id), getPendingRequests(user.id)]);
    setFriends(f);
    setRequests(r);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, [user]);

  useEffect(() => {
    if (!user || tab !== "search" || query.length < 2) { setSearchResults([]); return; }
    const timeout = setTimeout(async () => {
      const results = await searchUsers(query, user.id);
      const friendIds = new Set(friends.map((f) => f.id));
      setSearchResults(results.filter((r) => !friendIds.has(r.id)));
    }, 300);
    return () => clearTimeout(timeout);
  }, [query, tab, user, friends]);

  const handleSend = async (friendId: string) => {
    if (!user) return;
    const ok = await sendFriendRequest(user.id, friendId);
    if (ok) {
      setSentIds((prev) => new Set(prev).add(friendId));
      toast.success("Request sent!", toastStyle);
    }
  };

  const handleAccept = async (req: FriendRequest) => {
    const ok = await acceptFriendRequest(req.id);
    if (ok) { toast.success("Friend added!", toastStyle); loadData(); }
  };

  const handleDecline = async (req: FriendRequest) => {
    const ok = await declineFriendRequest(req.id);
    if (ok) { setRequests((prev) => prev.filter((r) => r.id !== req.id)); }
  };

  const handleRemove = async (friendId: string) => {
    if (!user) return;
    const ok = await removeFriend(user.id, friendId);
    if (ok) { toast.success("Friend removed", toastStyle); loadData(); }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[var(--bg)]">
      <div className="px-5 pt-14 pb-2">
        <button onClick={() => router.back()} className="flex items-center gap-1.5 text-[14px] text-[var(--accent)] font-medium active:opacity-70 mb-3">
          <ArrowLeft size={18} /> Back
        </button>
        <h1 className="text-[26px] font-bold tracking-tight">Friends</h1>
        <p className="text-[13px] text-[var(--text-tertiary)] mt-0.5">
          {friends.length} friend{friends.length !== 1 ? "s" : ""}
          {requests.length > 0 && <span className="text-[var(--accent)]"> · {requests.length} pending</span>}
        </p>
      </div>

      <div className="px-5 py-3 flex gap-2">
        {(["friends", "requests", "search"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-full text-[13px] font-medium transition-all ${
              tab === t ? "bg-[var(--accent)] text-white" : "bg-[var(--bg-secondary)] text-[var(--text-secondary)]"
            }`}
          >
            {t === "friends" ? "Friends" : t === "requests" ? `Requests${requests.length > 0 ? ` (${requests.length})` : ""}` : "Add"}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-6">
        {tab === "search" && (
          <div className="relative mb-4">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" />
            <input
              type="text"
              placeholder="Search by name..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
              className="w-full bg-[var(--bg-secondary)] rounded-full pl-9 pr-4 py-2.5 text-[14px] placeholder-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
            />
          </div>
        )}

        {tab === "friends" && (
          loading ? (
            <p className="text-center text-[13px] text-[var(--text-tertiary)] py-10">Loading...</p>
          ) : friends.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-3xl mb-2">👋</p>
              <p className="text-[15px] font-semibold">No friends yet</p>
              <p className="text-[13px] text-[var(--text-tertiary)] mt-1">Search and add friends to see them here</p>
              <button onClick={() => setTab("search")} className="mt-4 px-5 py-2.5 bg-[var(--accent)] text-white text-[13px] font-semibold rounded-full">
                Find Friends
              </button>
            </div>
          ) : (
            friends.map((f) => (
              <div key={f.id} className="flex items-center gap-3 py-3 border-b border-[var(--border-light)]">
                {f.avatar_url ? (
                  <img src={f.avatar_url} alt="" className="w-11 h-11 rounded-full object-cover" />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center text-[14px] font-bold">
                    {(f.display_name || "?").charAt(0)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-semibold truncate">{f.display_name || "User"}</p>
                  {f.username && <p className="text-[12px] text-[var(--text-tertiary)]">@{f.username}</p>}
                </div>
                <button onClick={() => handleRemove(f.id)} className="p-2 rounded-full active:bg-[var(--bg-secondary)]">
                  <UserMinus size={16} className="text-[var(--text-tertiary)]" />
                </button>
              </div>
            ))
          )
        )}

        {tab === "requests" && (
          requests.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-3xl mb-2">📬</p>
              <p className="text-[15px] font-semibold">No pending requests</p>
            </div>
          ) : (
            requests.map((r) => (
              <div key={r.id} className="flex items-center gap-3 py-3 border-b border-[var(--border-light)]">
                {r.profile.avatar_url ? (
                  <img src={r.profile.avatar_url} alt="" className="w-11 h-11 rounded-full object-cover" />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center text-[14px] font-bold">
                    {(r.profile.display_name || "?").charAt(0)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-semibold truncate">{r.profile.display_name || "User"}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleAccept(r)} className="w-9 h-9 rounded-full bg-[var(--accent)] flex items-center justify-center">
                    <Check size={16} className="text-white" />
                  </button>
                  <button onClick={() => handleDecline(r)} className="w-9 h-9 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center">
                    <X size={16} className="text-[var(--text-tertiary)]" />
                  </button>
                </div>
              </div>
            ))
          )
        )}

        {tab === "search" && (
          searchResults.length === 0 && query.length >= 2 ? (
            <p className="text-center text-[13px] text-[var(--text-tertiary)] py-10">No users found</p>
          ) : (
            searchResults.map((u) => (
              <div key={u.id} className="flex items-center gap-3 py-3 border-b border-[var(--border-light)]">
                {u.avatar_url ? (
                  <img src={u.avatar_url} alt="" className="w-11 h-11 rounded-full object-cover" />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-[var(--bg-secondary)] flex items-center justify-center text-[14px] font-bold">
                    {(u.display_name || "?").charAt(0)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-[15px] font-semibold truncate">{u.display_name || "User"}</p>
                  {u.username && <p className="text-[12px] text-[var(--text-tertiary)]">@{u.username}</p>}
                </div>
                {sentIds.has(u.id) ? (
                  <span className="text-[12px] text-[var(--text-tertiary)] font-medium">Sent</span>
                ) : (
                  <button onClick={() => handleSend(u.id)} className="w-9 h-9 rounded-full bg-[var(--accent)] flex items-center justify-center">
                    <UserPlus size={16} className="text-white" />
                  </button>
                )}
              </div>
            ))
          )
        )}
      </div>
    </div>
  );
}
