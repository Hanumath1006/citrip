"use client";

import { useState } from "react";
import { Wand2, ArrowRight, Pencil } from "lucide-react";
import { REFINEMENTS } from "@/lib/types";
import { Pill } from "@/components/ui/primitives";
import { Button } from "@/components/ui/Button";

export function RefinementBar({
  onRefine,
  busy,
  editHref,
  refinesLeft,
}: {
  onRefine: (text: string) => void;
  busy: boolean;
  /**
   * Where "Edit inputs" goes. Lives in this card because editing the
   * original inputs is the other way to change the plan — the refinements
   * above adjust the result, this changes what produced it.
   */
  editHref?: string;
  /** Free changes left for this plan; null/undefined = no limit to show. */
  refinesLeft?: number | null;
}) {
  const [text, setText] = useState("");
  const outOfRefines = refinesLeft === 0;
  const locked = busy || outOfRefines;

  function submitFree(e: React.FormEvent) {
    e.preventDefault();
    const t = text.trim();
    if (t && !locked) {
      onRefine(t);
      setText("");
    }
  }

  return (
    <div className="rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-[var(--shadow-card)]">
      <div className="flex items-center gap-2 text-sm font-semibold text-ink">
        <Wand2 className="h-4 w-4 text-brand" />
        Change this plan
        {typeof refinesLeft === "number" && (
          <span
            className={
              outOfRefines
                ? "ml-auto rounded-[var(--radius-pill)] bg-line-soft px-2.5 py-1 text-xs font-medium text-muted"
                : "ml-auto rounded-[var(--radius-pill)] bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand"
            }
          >
            {outOfRefines
              ? "No free changes left"
              : `${refinesLeft} free change${refinesLeft === 1 ? "" : "s"} left`}
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {REFINEMENTS.map((r) => (
          <Pill key={r} onClick={() => !locked && onRefine(r)} disabled={locked}>
            {r}
          </Pill>
        ))}
      </div>

      <form onSubmit={submitFree} className="mt-4 flex items-center gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            outOfRefines
              ? "Edit the inputs below to plan a fresh version"
              : "Or tell the AI exactly what to change…"
          }
          disabled={locked}
          className="h-11 flex-1 rounded-xl border border-line bg-surface-raised px-3.5 text-sm placeholder:text-faint focus:border-ink/40 focus:outline-none focus:ring-4 focus:ring-ink/5 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={locked || !text.trim()}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-white transition hover:bg-ink-soft disabled:opacity-40"
          aria-label="Apply change"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      {editHref && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-sm text-muted">
            Wrong city, dates or budget? Change the inputs instead.
          </p>
          <Button href={editHref} variant="secondary" size="sm">
            <Pencil className="h-4 w-4" />
            Edit inputs
          </Button>
        </div>
      )}
    </div>
  );
}
