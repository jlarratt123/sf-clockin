import { supabase } from "./supabase";
import { bars } from "@/data/bars";

export interface ClockInRow {
  id: string;
  user_id: string;
  bar_id: string;
  caption: string;
  drinks: number;
  photo_url: string | null;
  created_at: string;
  profiles: {
    id: string;
    display_name: string | null;
    avatar_url: string | null;
    username: string | null;
  };
  companions: {
    companion_id: string;
    profiles: {
      id: string;
      display_name: string | null;
      avatar_url: string | null;
    };
  }[];
}

export interface FeedClockIn {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string | null;
  barId: string;
  barName: string;
  companions: { id: string; name: string; avatar: string | null }[];
  drinks: number;
  caption: string;
  photoUrl: string | null;
  timestamp: number;
  tags: string[];
}

function rowToFeedClockIn(row: ClockInRow): FeedClockIn {
  const bar = bars.find((b) => b.id === row.bar_id);
  return {
    id: row.id,
    userId: row.user_id,
    userName: row.profiles?.display_name || "User",
    userAvatar: row.profiles?.avatar_url || null,
    barId: row.bar_id,
    barName: bar?.name || "Unknown Bar",
    companions: (row.companions || []).map((c) => ({
      id: c.companion_id,
      name: c.profiles?.display_name || "User",
      avatar: c.profiles?.avatar_url || null,
    })),
    drinks: row.drinks,
    caption: row.caption || "",
    photoUrl: row.photo_url,
    timestamp: new Date(row.created_at).getTime(),
    tags: bar?.tags || [],
  };
}

const CLOCKIN_QUERY = `
  id, user_id, bar_id, caption, drinks, photo_url, created_at,
  profiles!clock_ins_user_id_fkey(id, display_name, avatar_url, username),
  companions:clock_in_companions(
    companion_id,
    profiles(id, display_name, avatar_url)
  )
`;

export async function fetchFeed(limit = 50): Promise<FeedClockIn[]> {
  const { data, error } = await supabase
    .from("clock_ins")
    .select(CLOCKIN_QUERY)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) { console.error("fetchFeed error:", error); return []; }
  return (data as unknown as ClockInRow[]).map(rowToFeedClockIn);
}

export async function fetchBarClockIns(barId: string, limit = 20): Promise<FeedClockIn[]> {
  const { data, error } = await supabase
    .from("clock_ins")
    .select(CLOCKIN_QUERY)
    .eq("bar_id", barId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) { console.error("fetchBarClockIns error:", error); return []; }
  return (data as unknown as ClockInRow[]).map(rowToFeedClockIn);
}

export async function fetchUserClockIns(userId: string, limit = 50): Promise<FeedClockIn[]> {
  const { data, error } = await supabase
    .from("clock_ins")
    .select(CLOCKIN_QUERY)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) { console.error("fetchUserClockIns error:", error); return []; }
  return (data as unknown as ClockInRow[]).map(rowToFeedClockIn);
}

export async function insertClockIn(
  userId: string,
  barId: string,
  drinks: number,
  caption: string,
  companionIds: string[],
  photoUrl?: string,
): Promise<string | null> {
  const { data, error } = await supabase
    .from("clock_ins")
    .insert({ user_id: userId, bar_id: barId, drinks, caption, photo_url: photoUrl || null })
    .select("id")
    .single();

  if (error) { console.error("insertClockIn error:", error); return null; }

  if (companionIds.length > 0) {
    const rows = companionIds.map((cid) => ({ clock_in_id: data.id, companion_id: cid }));
    await supabase.from("clock_in_companions").insert(rows);
  }

  return data.id;
}

export async function deleteClockIn(clockInId: string): Promise<boolean> {
  const { error } = await supabase.from("clock_ins").delete().eq("id", clockInId);
  if (error) { console.error("deleteClockIn error:", error); return false; }
  return true;
}

export async function fetchFriends(userId: string) {
  const { data, error } = await supabase
    .from("friendships")
    .select("friend_id, user_id, status, profiles!friendships_friend_id_fkey(id, display_name, avatar_url)")
    .or(`user_id.eq.${userId},friend_id.eq.${userId}`)
    .eq("status", "accepted");

  if (error) { console.error("fetchFriends error:", error); return []; }
  return (data || []).map((f: any) => ({
    id: f.friend_id === userId ? f.user_id : f.friend_id,
    name: f.profiles?.display_name || "User",
    avatar: f.profiles?.avatar_url || null,
  }));
}

export async function fetchBarStats(barId: string) {
  const { count } = await supabase
    .from("clock_ins")
    .select("*", { count: "exact", head: true })
    .eq("bar_id", barId);

  return { totalClockIns: count || 0 };
}

export async function fetchUserStats(userId: string) {
  const { data } = await supabase
    .from("clock_ins")
    .select("bar_id, drinks")
    .eq("user_id", userId);

  const clockIns = data || [];
  const totalDrinks = clockIns.reduce((sum, c) => sum + (c.drinks || 0), 0);
  const uniqueBars = new Set(clockIns.map((c) => c.bar_id)).size;

  return { totalClockIns: clockIns.length, totalDrinks, uniqueBars };
}
