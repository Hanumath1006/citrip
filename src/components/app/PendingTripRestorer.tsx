"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { hasPendingSave } from "@/lib/plannerSession";

/**
 * After a guest signs up to save their preview plan, wherever sign-up lands
 * them (dashboard, a fresh tab from the confirmation email), send them back
 * to that plan so it saves. Rendered only inside the signed-in shell.
 */
export function PendingTripRestorer() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/plan/result" && hasPendingSave()) {
      router.replace("/plan/result?save=1");
    }
  }, [pathname, router]);

  return null;
}
