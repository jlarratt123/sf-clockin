import { supabase } from "./supabase";

export async function getUserBarIds(userId: string): Promise<{
  been: Set<string>;
  favorites: Set<string>;
  wantToTry: Set<string>;
}> {
  const [beenRes, favRes, wttRes] = await Promise.all([
    supabase.from("been_to").select("bar_id").eq("user_id", userId),
    supabase.from("favorites").select("bar_id").eq("user_id", userId),
    supabase.from("want_to_try").select("bar_id").eq("user_id", userId),
  ]);

  return {
    been: new Set((beenRes.data || []).map((r) => r.bar_id)),
    favorites: new Set((favRes.data || []).map((r) => r.bar_id)),
    wantToTry: new Set((wttRes.data || []).map((r) => r.bar_id)),
  };
}

export async function toggleBeen(userId: string, barId: string, current: boolean): Promise<boolean> {
  if (current) {
    const { error } = await supabase.from("been_to").delete().eq("user_id", userId).eq("bar_id", barId);
    return !error;
  } else {
    const { error } = await supabase.from("been_to").upsert({ user_id: userId, bar_id: barId }, { onConflict: "user_id,bar_id" });
    return !error;
  }
}

export async function toggleFavorite(userId: string, barId: string, current: boolean): Promise<boolean> {
  if (current) {
    const { error } = await supabase.from("favorites").delete().eq("user_id", userId).eq("bar_id", barId);
    return !error;
  } else {
    const { error } = await supabase.from("favorites").insert({ user_id: userId, bar_id: barId });
    return !error;
  }
}

export async function toggleWantToTry(userId: string, barId: string, current: boolean): Promise<boolean> {
  if (current) {
    const { error } = await supabase.from("want_to_try").delete().eq("user_id", userId).eq("bar_id", barId);
    return !error;
  } else {
    const { error } = await supabase.from("want_to_try").insert({ user_id: userId, bar_id: barId });
    return !error;
  }
}
