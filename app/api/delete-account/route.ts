import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceRoleKey) {
    return NextResponse.json({ error: "Service role key not configured" }, { status: 500 });
  }

  const userClient = createClient(supabaseUrl, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    global: { headers: { Authorization: authHeader } },
  });

  const { data: { user }, error: authError } = await userClient.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  // Delete user's photos from storage
  const { data: photos } = await adminClient.storage
    .from("clock-in-photos")
    .list(user.id);

  if (photos && photos.length > 0) {
    const paths = photos.map((f) => `${user.id}/${f.name}`);
    await adminClient.storage.from("clock-in-photos").remove(paths);
  }

  // Delete user data (cascade handles clock_ins, companions, friendships, favorites)
  await adminClient.from("profiles").delete().eq("id", user.id);

  // Delete auth user
  const { error } = await adminClient.auth.admin.deleteUser(user.id);
  if (error) return NextResponse.json({ error: "Failed to delete account" }, { status: 500 });

  return NextResponse.json({ success: true });
}
