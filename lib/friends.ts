import { supabase } from "./supabase";

export interface FriendProfile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  username: string | null;
}

export interface FriendRequest {
  id: string;
  user_id: string;
  friend_id: string;
  status: string;
  created_at: string;
  profile: FriendProfile;
}

export async function searchUsers(query: string, currentUserId: string): Promise<FriendProfile[]> {
  if (!query || query.length < 2) return [];

  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, avatar_url, username")
    .neq("id", currentUserId)
    .or(`display_name.ilike.%${query}%,username.ilike.%${query}%`)
    .limit(20);

  if (error) { console.error("searchUsers error:", error); return []; }
  return data || [];
}

export async function sendFriendRequest(userId: string, friendId: string): Promise<boolean> {
  const { error } = await supabase
    .from("friendships")
    .insert({ user_id: userId, friend_id: friendId, status: "pending" });

  if (error) { console.error("sendFriendRequest error:", error); return false; }
  return true;
}

export async function acceptFriendRequest(requestId: string): Promise<boolean> {
  const { error } = await supabase
    .from("friendships")
    .update({ status: "accepted" })
    .eq("id", requestId);

  if (error) { console.error("acceptFriendRequest error:", error); return false; }
  return true;
}

export async function declineFriendRequest(requestId: string): Promise<boolean> {
  const { error } = await supabase
    .from("friendships")
    .delete()
    .eq("id", requestId);

  if (error) { console.error("declineFriendRequest error:", error); return false; }
  return true;
}

export async function removeFriend(userId: string, friendId: string): Promise<boolean> {
  const { error } = await supabase
    .from("friendships")
    .delete()
    .or(`and(user_id.eq.${userId},friend_id.eq.${friendId}),and(user_id.eq.${friendId},friend_id.eq.${userId})`);

  if (error) { console.error("removeFriend error:", error); return false; }
  return true;
}

export async function getFriends(userId: string): Promise<FriendProfile[]> {
  const { data, error } = await supabase
    .from("friendships")
    .select(`
      id, user_id, friend_id, status,
      friend:profiles!friendships_friend_id_fkey(id, display_name, avatar_url, username),
      sender:profiles!friendships_user_id_fkey(id, display_name, avatar_url, username)
    `)
    .or(`user_id.eq.${userId},friend_id.eq.${userId}`)
    .eq("status", "accepted");

  if (error) { console.error("getFriends error:", error); return []; }

  return (data || []).map((row: any) => {
    if (row.user_id === userId) return row.friend as FriendProfile;
    return row.sender as FriendProfile;
  });
}

export async function getPendingRequests(userId: string): Promise<FriendRequest[]> {
  const { data, error } = await supabase
    .from("friendships")
    .select(`
      id, user_id, friend_id, status, created_at,
      profile:profiles!friendships_user_id_fkey(id, display_name, avatar_url, username)
    `)
    .eq("friend_id", userId)
    .eq("status", "pending");

  if (error) { console.error("getPendingRequests error:", error); return []; }
  return (data || []) as unknown as FriendRequest[];
}

export async function getFriendshipStatus(userId: string, otherUserId: string): Promise<string | null> {
  const { data } = await supabase
    .from("friendships")
    .select("status")
    .or(`and(user_id.eq.${userId},friend_id.eq.${otherUserId}),and(user_id.eq.${otherUserId},friend_id.eq.${userId})`)
    .maybeSingle();

  return data?.status || null;
}
