"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";

/** Root-layout chrome only. Authorization is enforced separately on the server. */
export function StorefrontOnly({ children }: { children: ReactNode }) {
  return useSelectedLayoutSegment() === "admin" ? null : children;
}
