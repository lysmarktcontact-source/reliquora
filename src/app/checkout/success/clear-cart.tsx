"use client";

import { useEffect, useRef } from "react";
import { publicIntegrations } from "@/config/integrations";
import { trackEvent } from "@/components/consent/analytics";
import { useCart } from "@/stores/cart";

export function ClearCartOnSuccess({ transactionId, value, currency }: { transactionId: string; value: number; currency: string }) {
  const clear = useCart((s) => s.clear);
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    clear();
    const key = `hv-tracked-${transactionId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    // Both calls are no-ops unless the visitor consented and the IDs are configured.
    trackEvent("purchase", { transaction_id: transactionId, value, currency });
    const { googleAdsId, googleAdsPurchaseLabel } = publicIntegrations;
    if (googleAdsId && googleAdsPurchaseLabel) {
      trackEvent("conversion", { send_to: `${googleAdsId}/${googleAdsPurchaseLabel}`, value, currency, transaction_id: transactionId });
    }
  }, [clear, transactionId, value, currency]);
  return null;
}
