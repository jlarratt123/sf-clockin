import { supabase } from "./supabase";

// Train management
export function isTrainActive(trainActive: boolean | null, createdAt: string | number): boolean {
  if (trainActive === false) return false;
  const created = typeof createdAt === "number" ? createdAt : new Date(createdAt).getTime();
  const hoursSince = (Date.now() - created) / (1000 * 60 * 60);
  return hoursSince < 24;
}

export async function closeTrain(clockInId: string, userId?: string, timestamp?: number) {
  if (userId && timestamp) {
    const dayStart = new Date(timestamp);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(timestamp);
    dayEnd.setHours(23, 59, 59, 999);
    const { error } = await supabase
      .from("clock_ins")
      .update({ train_active: false } as any)
      .eq("user_id", userId)
      .gte("created_at", dayStart.toISOString())
      .lte("created_at", dayEnd.toISOString());
    if (error) console.error("closeTrain error:", error);
    return !error;
  }
  const { error } = await supabase.from("clock_ins").update({ train_active: false } as any).eq("id", clockInId);
  if (error) console.error("closeTrain error:", error);
  return !error;
}

// Hop on the train
export async function hopOn(clockInId: string, userId: string, photoUrl?: string, caption?: string) {
  const { error } = await supabase.from("hop_ons").insert({
    clock_in_id: clockInId, user_id: userId, photo_url: photoUrl || null, caption: caption || "",
  });
  return !error;
}

export async function getHopOns(clockInId: string) {
  const { data } = await supabase
    .from("hop_ons")
    .select("id, user_id, photo_url, caption, created_at, profiles(id, display_name, avatar_url)")
    .eq("clock_in_id", clockInId)
    .order("created_at", { ascending: true });
  return (data || []).map((h: any) => ({
    id: h.id,
    userId: h.user_id,
    userName: h.profiles?.display_name || "User",
    userAvatar: h.profiles?.avatar_url || null,
    photoUrl: h.photo_url,
    caption: h.caption,
    createdAt: h.created_at,
  }));
}

export async function removeHopOn(clockInId: string, userId: string) {
  const { error } = await supabase.from("hop_ons").delete().eq("clock_in_id", clockInId).eq("user_id", userId);
  if (error) console.error("removeHopOn error:", error);
  return !error;
}

// Cheers
export async function toggleCheers(clockInId: string, userId: string, current: boolean) {
  if (current) {
    const { error } = await supabase.from("cheers").delete().eq("clock_in_id", clockInId).eq("user_id", userId);
    if (error) console.error("toggleCheers delete error:", error);
    return !error;
  } else {
    const { error } = await supabase.from("cheers").insert({ clock_in_id: clockInId, user_id: userId });
    if (error) console.error("toggleCheers insert error:", error);
    return !error;
  }
}

export async function getCheersCount(clockInId: string) {
  const { count, error } = await supabase.from("cheers").select("*", { count: "exact", head: true }).eq("clock_in_id", clockInId);
  if (error) { console.error("getCheersCount error:", error); return 0; }
  return count || 0;
}

export async function hasUserCheered(clockInId: string, userId: string) {
  const { data, error } = await supabase.from("cheers").select("id").eq("clock_in_id", clockInId).eq("user_id", userId).maybeSingle();
  if (error) { console.error("hasUserCheered error:", error); return false; }
  return !!data;
}

// Comments
export async function addComment(clockInId: string, userId: string, text: string) {
  const { error } = await supabase.from("comments").insert({ clock_in_id: clockInId, user_id: userId, text });
  if (error) console.error("addComment error:", error);
  return !error;
}

export async function getComments(clockInId: string) {
  const { data } = await supabase
    .from("comments")
    .select("id, text, created_at, user_id, profiles(id, display_name, avatar_url)")
    .eq("clock_in_id", clockInId)
    .order("created_at", { ascending: true });
  return (data || []).map((c: any) => ({
    id: c.id,
    userId: c.user_id,
    userName: c.profiles?.display_name || "User",
    userAvatar: c.profiles?.avatar_url || null,
    text: c.text,
    createdAt: c.created_at,
  }));
}

export async function deleteComment(commentId: string) {
  const { error } = await supabase.from("comments").delete().eq("id", commentId);
  return !error;
}

// Nudges
export async function sendNudge(fromUserId: string, toUserId: string, barId?: string) {
  const bar = barId ? (await import("@/data/bars")).bars.find((b) => b.id === barId) : null;
  const message = bar ? `Quick one @ ${bar.name}?` : "Quick one?";
  const { error } = await supabase.from("nudges").insert({
    from_user_id: fromUserId, to_user_id: toUserId, bar_id: barId || null, message,
  });
  return !error;
}

export async function getNudges(userId: string) {
  const { data } = await supabase
    .from("nudges")
    .select("id, from_user_id, bar_id, message, read, created_at, profiles!nudges_from_user_id_fkey(id, display_name, avatar_url)")
    .eq("to_user_id", userId)
    .eq("read", false)
    .order("created_at", { ascending: false })
    .limit(20);
  return (data || []).map((n: any) => ({
    id: n.id,
    fromUserId: n.from_user_id,
    fromName: n.profiles?.display_name || "Someone",
    fromAvatar: n.profiles?.avatar_url || null,
    barId: n.bar_id,
    message: n.message,
    createdAt: n.created_at,
  }));
}

export async function markNudgeRead(nudgeId: string) {
  await supabase.from("nudges").update({ read: true }).eq("id", nudgeId);
}

// Mount Rushmore (top 4 drinkers at a bar)
export async function getBarMountRushmore(barId: string) {
  const { data } = await supabase
    .from("clock_ins")
    .select("user_id, drinks, profiles!clock_ins_user_id_fkey(id, display_name, avatar_url)")
    .eq("bar_id", barId);

  if (!data || data.length === 0) return [];

  const totals: Record<string, { userId: string; name: string; avatar: string | null; drinks: number; visits: number }> = {};
  data.forEach((row: any) => {
    const uid = row.user_id;
    if (!totals[uid]) {
      totals[uid] = {
        userId: uid,
        name: row.profiles?.display_name || "User",
        avatar: row.profiles?.avatar_url || null,
        drinks: 0,
        visits: 0,
      };
    }
    totals[uid].drinks += row.drinks || 0;
    totals[uid].visits += 1;
  });

  return Object.values(totals)
    .sort((a, b) => b.drinks - a.drinks)
    .slice(0, 4);
}

// Bar photos from clock-ins
export async function getBarPhotos(barId: string, limit = 12) {
  const clockInPhotos = await supabase
    .from("clock_ins")
    .select("photo_url, profiles!clock_ins_user_id_fkey(display_name)")
    .eq("bar_id", barId)
    .not("photo_url", "is", null)
    .order("created_at", { ascending: false })
    .limit(limit);

  const hopOnPhotos = await supabase
    .from("hop_ons")
    .select("photo_url, clock_ins!inner(bar_id), profiles(display_name)")
    .eq("clock_ins.bar_id", barId)
    .not("photo_url", "is", null)
    .order("created_at", { ascending: false })
    .limit(limit);

  const photos: string[] = [];
  (clockInPhotos.data || []).forEach((r: any) => { if (r.photo_url) photos.push(r.photo_url); });
  (hopOnPhotos.data || []).forEach((r: any) => { if (r.photo_url) photos.push(r.photo_url); });

  return photos.slice(0, limit);
}
