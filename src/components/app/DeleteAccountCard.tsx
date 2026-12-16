"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Card } from "@/components/ui/primitives";

/** Settings card that permanently deletes the account after typed confirmation. */
export function DeleteAccountCard() {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: typed.trim() }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? "Something went wrong.");
      // Full reload so every cached signed-in view is dropped.
      window.location.assign("/?account=deleted");
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <Card className="p-6">
      <div className="flex items-center gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-red-50 text-red-600">
          <Trash2 className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="font-medium">Delete account</p>
          <p className="text-sm text-muted">
            Permanently remove your account, trips, favourites and saved places.
          </p>
        </div>
        {!open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="ml-auto shrink-0 text-sm font-medium text-red-600 hover:underline"
          >
            Delete
          </button>
        )}
      </div>

      {open && (
        <div className="mt-5 space-y-3 rounded-xl border border-red-200 bg-red-50/60 p-4">
          <p className="text-sm text-ink-soft">
            This can&apos;t be undone. Shared trip links will stop working too. Type{" "}
            <strong>DELETE</strong> to confirm.
          </p>
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder="DELETE"
            autoComplete="off"
            aria-label='Type "DELETE" to confirm'
            className="h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-100"
          />
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setTyped("");
                setError(null);
              }}
              disabled={busy}
              className="h-10 rounded-[var(--radius-pill)] px-4 text-sm font-medium text-ink-soft hover:bg-line-soft"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={remove}
              disabled={busy || typed.trim() !== "DELETE"}
              className="h-10 rounded-[var(--radius-pill)] bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {busy ? "Deleting…" : "Delete my account"}
            </button>
          </div>
        </div>
      )}
    </Card>
  );
}
