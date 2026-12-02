"use client";

import { useSyncExternalStore } from "react";

export interface ConsentState {
  analytics: boolean;
  marketing: boolean;
  /** ISO timestamp of the decision. */
  decidedAt: string;
  version: 1;
}

const KEY = "hv-consent";
const EVENT = "hv:consent-change";
export const OPEN_EVENT = "hv:open-consent";

function read(): ConsentState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as ConsentState;
    return v.version === 1 ? v : null;
  } catch {
    return null;
  }
}

let cached: { raw: string | null; value: ConsentState | null } = { raw: null, value: null };
function snapshot(): ConsentState | null {
  const raw = typeof localStorage === "undefined" ? null : localStorage.getItem(KEY);
  if (raw !== cached.raw) cached = { raw, value: read() };
  return cached.value;
}

export function saveConsent(analytics: boolean, marketing: boolean) {
  const v: ConsentState = { analytics, marketing, decidedAt: new Date().toISOString(), version: 1 };
  localStorage.setItem(KEY, JSON.stringify(v));
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** `undefined` during SSR/hydration, `null` when no decision has been made yet. */
export function useConsent(): ConsentState | null | undefined {
  return useSyncExternalStore(subscribe, snapshot, () => undefined);
}

export function openConsentSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}
