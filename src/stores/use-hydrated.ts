"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** True after hydration — use before rendering values that come from localStorage. */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
