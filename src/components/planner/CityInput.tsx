"use client";

import { useEffect, useId, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { Input } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

interface Suggestion {
  placeId: string;
  main: string;
  secondary: string;
}

const DEBOUNCE_MS = 250;
const MIN_CHARS = 2;

function label(s: Suggestion) {
  return s.secondary ? `${s.main}, ${s.secondary}` : s.main;
}

/**
 * Destination field with a city dropdown (Google Places Autocomplete via
 * /api/places/cities). Typing anything still works: suggestions only help,
 * so a failed lookup just means no dropdown.
 */
export function CityInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (city: string) => void;
  placeholder?: string;
}) {
  const listId = useId();
  const [items, setItems] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  // Set when the value came from picking a suggestion (or a chip), so we
  // don't immediately look it up again.
  const settled = useRef<string | null>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = value.trim();
    if (q.length < MIN_CHARS || q === settled.current) {
      setItems([]);
      setOpen(false);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/places/cities?q=${encodeURIComponent(q)}`, {
          signal: ctrl.signal,
        });
        if (!res.ok) return;
        const body = (await res.json()) as { suggestions?: Suggestion[] };
        const next = body.suggestions ?? [];
        setItems(next);
        setActive(-1);
        setOpen(next.length > 0 && document.activeElement === wrap.current?.querySelector("input"));
      } catch {
        /* aborted or offline: no dropdown */
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [value]);

  // Close when clicking anywhere else.
  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  function pick(s: Suggestion) {
    const city = label(s);
    settled.current = city;
    onChange(city);
    setOpen(false);
    setItems([]);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open || items.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % items.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? items.length - 1 : i - 1));
    } else if (e.key === "Enter" && active >= 0) {
      // Pick the highlighted city instead of submitting the form.
      e.preventDefault();
      pick(items[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={wrap} className="relative">
      <Input
        value={value}
        onChange={(e) => {
          settled.current = null;
          onChange(e.target.value);
        }}
        onFocus={() => items.length > 0 && setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        autoFocus
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        // A destination, not the user's own address: keep the browser's
        // contact/address autofill and password-manager icons out of it.
        name="destination"
        autoComplete="off"
        data-1p-ignore
        data-lpignore="true"
        data-bwignore
        data-form-type="other"
      />

      {open && items.length > 0 && (
        <div className="absolute inset-x-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl border border-card-edge bg-surface shadow-[var(--shadow-card)]">
          <ul id={listId} role="listbox" className="py-1">
            {items.map((s, i) => (
              <li
                key={s.placeId}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                // mousedown, not click: fires before the input loses focus.
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(s);
                }}
                onMouseEnter={() => setActive(i)}
                className={cn(
                  "flex cursor-pointer items-center gap-3 px-3.5 py-2.5 text-sm",
                  i === active ? "bg-brand-soft" : "hover:bg-line-soft"
                )}
              >
                <MapPin
                  className={cn("h-4 w-4 shrink-0", i === active ? "text-brand" : "text-faint")}
                />
                <span className="min-w-0 truncate">
                  <span className="font-medium text-ink">{s.main}</span>
                  {s.secondary && <span className="text-muted"> · {s.secondary}</span>}
                </span>
              </li>
            ))}
          </ul>
          {/* Google requires attribution when showing its predictions without a map. */}
          <div className="border-t border-line px-3.5 py-1.5 text-right text-[11px] text-faint">
            Powered by Google
          </div>
        </div>
      )}
    </div>
  );
}
