import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

/**
 * Turn on the public link for a trip the current user owns, returning its
 * token. Idempotent: a trip that is already shared keeps its existing token,
 * so links sent earlier keep working.
 */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const { data: trip } = await supabase
    .from("trips")
    .select("id, share_token")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!trip) {
    return NextResponse.json({ error: "Trip not found." }, { status: 404 });
  }
  if (trip.share_token) {
    return NextResponse.json({ token: trip.share_token });
  }

  // 128 bits of randomness: the link is the only thing guarding the trip.
  const token = randomBytes(16).toString("base64url");
  const { error } = await supabase
    .from("trips")
    .update({ share_token: token })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) {
    console.error("Enabling trip share failed:", error);
    return NextResponse.json({ error: "Could not create a link." }, { status: 500 });
  }
  return NextResponse.json({ token });
}

/** Revoke the public link. Anyone holding the old URL then gets a 404. */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const { error } = await supabase
    .from("trips")
    .update({ share_token: null })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) {
    return NextResponse.json({ error: "Could not stop sharing." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
