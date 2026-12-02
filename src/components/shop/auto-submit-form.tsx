"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

/**
 * A GET form that works without JavaScript (submit button) and, when JS is
 * available, applies filters instantly on change.
 */
export function AutoSubmitForm({ action, children, className }: { action: string; children: React.ReactNode; className?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <form
      action={action}
      method="get"
      className={className}
      data-pending={pending || undefined}
      onChange={(e) => {
        const form = e.currentTarget;
        const params = new URLSearchParams();
        for (const [k, v] of new FormData(form)) if (typeof v === "string" && v !== "") params.append(k, v);
        start(() => router.replace(`${action}${params.size ? `?${params}` : ""}`, { scroll: false }));
      }}
    >
      {children}
    </form>
  );
}
