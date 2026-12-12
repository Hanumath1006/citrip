"use client";

import { useState } from "react";
import { Share2, Check, Link2Off } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Creates (or reuses) the trip's public link, then opens the phone's share
 * sheet — Instagram DMs, iMessage, WhatsApp — or copies the link on desktop.
 */
export function ShareTripButton({
  id,
  title,
  city,
  initialToken,
}: {
  id: string;
  title: string;
  city: string;
  initialToken: string | null;
}) {
  const [token, setToken] = useState(initialToken);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  function flash(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(null), 2500);
  }

  async function share() {
    setBusy(true);
    try {
      let t = token;
      if (!t) {
        const res = await fetch(`/api/trips/${id}/share`, { method: "POST" });
        if (!res.ok) throw new Error();
        t = ((await res.json()) as { token: string }).token;
        setToken(t);
      }
      const url = `${window.location.origin}/t/${t}`;

      if (navigator.share) {
        try {
          await navigator.share({
            title,
            text: `Check out my plan for ${city} on Citrip`,
            url,
          });
          return;
        } catch (e) {
          // Closing the share sheet is not an error worth showing.
          if ((e as Error).name === "AbortError") return;
        }
      }
      await navigator.clipboard.writeText(url);
      flash("Link copied");
    } catch {
      flash("Couldn't create a link — try again");
    } finally {
      setBusy(false);
    }
  }

  async function stopSharing() {
    setBusy(true);
    try {
      const res = await fetch(`/api/trips/${id}/share`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setToken(null);
      flash("Link turned off");
    } catch {
      flash("Couldn't turn the link off — try again");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={share}
        disabled={busy}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-pill)] bg-brand px-4 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60"
        )}
      >
        {notice === "Link copied" ? (
          <Check className="h-4 w-4" />
        ) : (
          <Share2 className="h-4 w-4" />
        )}
        {notice === "Link copied" ? "Link copied" : "Share trip"}
      </button>
      <div aria-live="polite" className="text-xs">
        {notice && notice !== "Link copied" ? (
          <span className="text-muted">{notice}</span>
        ) : (
          token && (
            <button
              type="button"
              onClick={stopSharing}
              disabled={busy}
              className="inline-flex items-center gap-1 text-faint hover:text-ink"
            >
              <Link2Off className="h-3 w-3" /> Stop sharing
            </button>
          )
        )}
      </div>
    </div>
  );
}
