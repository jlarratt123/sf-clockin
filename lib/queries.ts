import { supabase } from "./supabase";
import { bars } from "@/data/bars";

export interface ClockInRow {
  id: string;
  user_id: string;
  bar_id: string;
  caption: string;
  drinks: number;
  photo_url: string | null;
  train_active?: boolean | null;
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
  trainActive: boolean | null;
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
    trainActive: (row as any).train_active ?? true,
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

function groupBySession(clockIns: FeedClockIn[]): FeedClockIn[] {
  // clockIns are sorted newest-first from the DB query.
  // Hop-ons are linked to the FIRST (oldest) clock-in of a session, so we must
  // use the oldest as the representative to keep clockIn.id stable across check-ins.
  // Sessions are then sorted by their most recent activity so the feed stays fresh.
  const sessionMap = new Map<string, { rep: FeedClockIn; latestTs: number }>();

  clockIns.forEach((ci) => {
    const day = new Date(ci.timestamp).toISOString().split("T")[0];
    const key = `${ci.userId}_${day}`;
    const existing = sessionMap.get(key);
    if (!existing) {
      sessionMap.set(key, { rep: ci, latestTs: ci.timestamp });
    } else {
      // ci.timestamp is older (DESC order), so update rep to older clock-in.
      sessionMap.set(key, { rep: ci, latestTs: existing.latestTs });
    }
  });

  return Array.from(sessionMap.values())
    .sort((a, b) => b.latestTs - a.latestTs)
    .map((v) => v.rep);
}

export async function fetchFeed(limit = 50): Promise<FeedClockIn[]> {
  const { data, error } = await supabase
    .from("clock_ins")
    .select(CLOCKIN_QUERY)
    .order("created_at", { ascending: false })
    .limit(limit * 3);

  if (error) { console.error("fetchFeed error:", error); return []; }
  const all = (data as unknown as ClockInRow[]).map(rowToFeedClockIn);
  return groupBySession(all).slice(0, limit);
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
    .limit(limit * 3);

  if (error) { console.error("fetchUserClockIns error:", error); return []; }
  const all = (data as unknown as ClockInRow[]).map(rowToFeedClockIn);
  return groupBySession(all).slice(0, limit);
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

export async function deleteSession(userId: string, timestamp: number): Promise<boolean> {
  const dayStart = new Date(timestamp);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(timestamp);
  dayEnd.setHours(23, 59, 59, 999);
  const { error } = await supabase
    .from("clock_ins")
    .delete()
    .eq("user_id", userId)
    .gte("created_at", dayStart.toISOString())
    .lte("created_at", dayEnd.toISOString());
  if (error) { console.error("deleteSession error:", error); return false; }
  return true;
}

export async function fetchActiveSession(userId: string): Promise<FeedClockIn | null> {
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { data, error } = await supabase
    .from("clock_ins")
    .select(CLOCKIN_QUERY)
    .eq("user_id", userId)
    .gte("created_at", twentyFourHoursAgo)
    .neq("train_active", false)
    .order("created_at", { ascending: true })
    .limit(1);

  if (error || !data || data.length === 0) return null;
  const row = data[0] as unknown as ClockInRow;
  const ci = rowToFeedClockIn(row);
  if ((row as any).train_active === false) return null;
  return ci;
}

export async function fetchFriends(userId: string) {
  // Everyone on the app is a drinking buddy
  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, avatar_url")
    .neq("id", userId)
    .limit(100);

  if (error) { console.error("fetchFriends error:", error); return []; }
  return (data || []).map((p: any) => ({
    id: p.id,
    name: p.display_name || "User",
    avatar: p.avatar_url || null,
  }));
}

export async function fetchBarStats(barId: string) {
  const { count } = await supabase
    .from("clock_ins")
    .select("*", { count: "exact", head: true })
    .eq("bar_id", barId);

  return { totalClockIns: count || 0 };
}

export interface MapBarPin {
  barId: string;
  visitors: { userId: string; name: string; avatar: string | null }[];
}

export async function fetchMapPins(userId: string): Promise<MapBarPin[]> {
  // Everyone is a drinking buddy -- show all clock-ins on the map
  const { data: clockIns } = await supabase
    .from("clock_ins")
    .select("bar_id, user_id, profiles!clock_ins_user_id_fkey(id, display_name, avatar_url)");

  if (!clockIns || clockIns.length === 0) return [];

  const barMap: Record<string, Map<string, { userId: string; name: string; avatar: string | null }>> = {};
  clockIns.forEach((ci: any) => {
    if (!barMap[ci.bar_id]) barMap[ci.bar_id] = new Map();
    if (!barMap[ci.bar_id].has(ci.user_id)) {
      barMap[ci.bar_id].set(ci.user_id, {
        userId: ci.user_id,
        name: ci.profiles?.display_name || "User",
        avatar: ci.profiles?.avatar_url || null,
      });
    }
  });

  return Object.entries(barMap).map(([barId, visitors]) => ({
    barId,
    visitors: Array.from(visitors.values()),
  }));
}

export async function fetchPublicProfile(userId: string) {
  const { data } = await supabase.from("profiles").select("*").eq("id", userId).single();
  return data;
}

export async function fetchTopDrinkingBuddies(userId: string, limit = 5) {
  const { data } = await supabase
    .from("clock_in_companions")
    .select("companion_id, clock_ins!inner(user_id)")
    .eq("clock_ins.user_id", userId);

  if (!data || data.length === 0) return [];

  const counts: Record<string, number> = {};
  data.forEach((row: any) => {
    counts[row.companion_id] = (counts[row.companion_id] || 0) + 1;
  });

  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, limit);
  const ids = sorted.map(([id]) => id);

  if (ids.length === 0) return [];

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, display_name, avatar_url")
    .in("id", ids);

  return sorted.map(([id, count]) => {
    const p = (profiles || []).find((p) => p.id === id);
    return { userId: id, name: p?.display_name || "User", avatar: p?.avatar_url || null, sessions: count };
  });
}

export async function fetchUserPhotos(userId: string, limit = 20) {
  const { data } = await supabase
    .from("clock_ins")
    .select("photo_url, bar_id, created_at")
    .eq("user_id", userId)
    .not("photo_url", "is", null)
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data || []).map((r) => ({ url: r.photo_url!, barId: r.bar_id, createdAt: r.created_at }));
}

export async function fetchUserBarPins(userId: string): Promise<{ barId: string; visits: number }[]> {
  const { data } = await supabase
    .from("clock_ins")
    .select("bar_id")
    .eq("user_id", userId);

  if (!data || data.length === 0) return [];

  const counts: Record<string, number> = {};
  data.forEach((r) => { counts[r.bar_id] = (counts[r.bar_id] || 0) + 1; });

  return Object.entries(counts).map(([barId, visits]) => ({ barId, visits }));
}

export async function updateProfile(userId: string, fields: { display_name?: string; bio?: string; avatar_url?: string }) {
  const { error } = await supabase.from("profiles").update(fields).eq("id", userId);
  if (error) {
    console.error("updateProfile error:", error);
    // If bio column doesn't exist yet, retry without it
    if (error.message?.includes("bio") || error.code === "42703") {
      const { bio, ...rest } = fields;
      if (Object.keys(rest).length > 0) {
        const { error: e2 } = await supabase.from("profiles").update(rest).eq("id", userId);
        if (e2) { console.error("updateProfile retry error:", e2); return false; }
        return true;
      }
    }
    return false;
  }
  return true;
}

export async function uploadAvatar(userId: string, file: File): Promise<string | null> {
  const ext = file.name.split(".").pop() || "jpg";

  // Try avatars bucket first
  const avatarPath = `${userId}/avatar.${ext}`;
  const { error } = await supabase.storage
    .from("avatars")
    .upload(avatarPath, file, { contentType: file.type, upsert: true });

  if (!error) {
    const { data } = supabase.storage.from("avatars").getPublicUrl(avatarPath);
    return data.publicUrl + `?t=${Date.now()}`;
  }

  console.error("Avatar upload error (avatars bucket):", error);

  // Fall back to clock-in-photos bucket which exists
  const fallbackPath = `${userId}/avatar-${Date.now()}.${ext}`;
  const { error: e2 } = await supabase.storage
    .from("clock-in-photos")
    .upload(fallbackPath, file, { contentType: file.type, upsert: true });

  if (e2) { console.error("Avatar upload fallback error:", e2); return null; }

  const { data } = supabase.storage.from("clock-in-photos").getPublicUrl(fallbackPath);
  return data.publicUrl;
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

export async function fetchSfLeaderboard(limit = 10): Promise<{
  userId: string; name: string; avatar: string | null; uniqueBars: number; totalBars: number; percentage: number;
}[]> {
  const totalBars = (await import("@/data/bars")).bars.length;

  const { data } = await supabase
    .from("clock_ins")
    .select("user_id, bar_id, profiles!clock_ins_user_id_fkey(id, display_name, avatar_url)");

  if (!data || data.length === 0) return [];

  const userBars: Record<string, { bars: Set<string>; name: string; avatar: string | null }> = {};
  data.forEach((row: any) => {
    const uid = row.user_id;
    if (!userBars[uid]) {
      userBars[uid] = {
        bars: new Set(),
        name: row.profiles?.display_name || "User",
        avatar: row.profiles?.avatar_url || null,
      };
    }
    userBars[uid].bars.add(row.bar_id);
  });

  return Object.entries(userBars)
    .map(([userId, data]) => ({
      userId,
      name: data.name,
      avatar: data.avatar,
      uniqueBars: data.bars.size,
      totalBars,
      percentage: Math.round((data.bars.size / totalBars) * 1000) / 10,
    }))
    .sort((a, b) => b.uniqueBars - a.uniqueBars)
    .slice(0, limit);
}

export async function fetchStreakData(userId: string) {
  const { data } = await supabase
    .from("clock_ins")
    .select("bar_id, drinks, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  const clockIns = data || [];
  if (clockIns.length === 0) return { currentStreak: 0, bestStreak: 0, weekendStreak: 0, bestWeekend: 0, loyalBar: null, loyalVisits: 0, bestLoyalVisits: 0, uniqueBuddies: 0 };

  // Day streak: consecutive days with a clock-in
  const days = new Set(clockIns.map((c) => new Date(c.created_at).toISOString().split("T")[0]));
  const sortedDays = Array.from(days).sort().reverse();

  let currentStreak = 0;
  let bestStreak = 0;
  let streak = 0;
  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

  for (let i = 0; i < sortedDays.length; i++) {
    const expected = new Date(Date.now() - (i * 86400000)).toISOString().split("T")[0];
    if (sortedDays[i] === expected || (i === 0 && sortedDays[0] === yesterday)) {
      streak++;
    } else if (i === 0) {
      break;
    } else {
      break;
    }
  }
  currentStreak = streak;

  // Best streak
  streak = 1;
  const allDays = Array.from(days).sort();
  for (let i = 1; i < allDays.length; i++) {
    const prev = new Date(allDays[i - 1]);
    const curr = new Date(allDays[i]);
    const diff = (curr.getTime() - prev.getTime()) / 86400000;
    if (diff === 1) streak++;
    else streak = 1;
    if (streak > bestStreak) bestStreak = streak;
  }
  if (currentStreak > bestStreak) bestStreak = currentStreak;

  // Weekend streak: consecutive weekends with clock-ins
  const weekendDates = clockIns
    .map((c) => new Date(c.created_at))
    .filter((d) => d.getDay() === 0 || d.getDay() === 5 || d.getDay() === 6);
  const weekendWeeks = new Set(weekendDates.map((d) => {
    const jan1 = new Date(d.getFullYear(), 0, 1);
    return `${d.getFullYear()}-${Math.ceil(((d.getTime() - jan1.getTime()) / 86400000 + jan1.getDay() + 1) / 7)}`;
  }));
  const sortedWeeks = Array.from(weekendWeeks).sort().reverse();
  let weekendStreak = 0;
  let bestWeekend = 0;
  let ws = 0;
  for (let i = 0; i < sortedWeeks.length; i++) {
    if (i === 0) { ws = 1; continue; }
    const [py, pw] = sortedWeeks[i - 1].split("-").map(Number);
    const [cy, cw] = sortedWeeks[i].split("-").map(Number);
    if ((py === cy && pw - cw === 1) || (py - cy === 1 && cw >= 50 && pw <= 2)) ws++;
    else { if (ws > bestWeekend) bestWeekend = ws; ws = 1; }
  }
  if (ws > bestWeekend) bestWeekend = ws;
  weekendStreak = ws;

  // Bar loyalty: most visited bar
  const barCounts: Record<string, number> = {};
  clockIns.forEach((c) => { barCounts[c.bar_id] = (barCounts[c.bar_id] || 0) + 1; });
  const topBar = Object.entries(barCounts).sort((a, b) => b[1] - a[1])[0];

  // Unique buddies
  const { data: companions } = await supabase
    .from("clock_in_companions")
    .select("companion_id, clock_ins!inner(user_id)")
    .eq("clock_ins.user_id", userId);
  const uniqueBuddies = new Set((companions || []).map((c: any) => c.companion_id)).size;

  return {
    currentStreak,
    bestStreak: Math.max(bestStreak, 1),
    weekendStreak,
    bestWeekend: Math.max(bestWeekend, 1),
    loyalBar: topBar ? topBar[0] : null,
    loyalVisits: topBar ? topBar[1] : 0,
    bestLoyalVisits: topBar ? topBar[1] : 0,
    uniqueBuddies,
  };
}

export async function fetchUserTrainHops(userId: string): Promise<number> {
  const { count, error } = await supabase
    .from("hop_ons")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);
  if (error) { console.error("fetchUserTrainHops error:", error); return 0; }
  return count || 0;
}
