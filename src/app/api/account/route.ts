import { NextResponse } from "next/server";
import { getAccountState } from "@/lib/auth";
import { createClient, createServiceClient } from "@/lib/supabase/server";

/**
 * Permanently deletes the signed-in user's account.
 *
 * Deleting the auth user cascades through the schema: profile, trips (and
 * their stops), favourites and saved places go with it; usage records keep
 * their cost figures but lose the link to the person (on delete set null).
 */
export async function DELETE(request: Request) {
  const account = await getAccountState();
  if (!account) {
    return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  }

  // The confirmation the user typed, so a stray request can't do this.
  const body = await request.json().catch(() => null);
  if (body?.confirm !== "DELETE") {
    return NextResponse.json({ error: 'Type "DELETE" to confirm.' }, { status: 400 });
  }

  // Never let the app lose its admin by accident.
  if (account.role === "admin") {
    return NextResponse.json(
      { error: "Admin accounts can't be deleted from here. Remove admin access first." },
      { status: 403 }
    );
  }

  const admin = createServiceClient();
  const { error } = await admin.auth.admin.deleteUser(account.userId);
  if (error) {
    console.error("[account] delete failed:", error.message);
    return NextResponse.json(
      { error: "We couldn't delete your account. Please try again or contact us." },
      { status: 500 }
    );
  }

  // Clear the session cookies; the user no longer exists, so ignore errors.
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch {
    /* already gone */
  }

  return NextResponse.json({ ok: true });
}
