"use client";

import { Heart } from "lucide-react";
import { useWishlist } from "@/stores/wishlist";
import { useHydrated } from "@/stores/use-hydrated";

export function WishlistButton({
  productId,
  productName,
  variant = "icon",
}: {
  productId: string;
  productName: string;
  variant?: "icon" | "full";
}) {
  const hydrated = useHydrated();
  const active = useWishlist((s) => s.ids.includes(productId)) && hydrated;
  const toggle = useWishlist((s) => s.toggle);
  const label = active ? `Remove ${productName} from wishlist` : `Save ${productName} to wishlist`;

  if (variant === "full") {
    return (
      <button type="button" onClick={() => toggle(productId)} aria-pressed={active} className="btn btn-secondary w-full">
        <Heart className={`h-4 w-4 ${active ? "fill-current" : ""}`} aria-hidden="true" />
        {active ? "Saved to wishlist" : "Save to wishlist"}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        toggle(productId);
      }}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className="grid h-9 w-9 place-items-center rounded-full bg-sand-50/85 text-ink-900 backdrop-blur transition hover:bg-sand-50"
    >
      <Heart className={`h-4 w-4 transition ${active ? "fill-ink-900" : ""}`} aria-hidden="true" />
    </button>
  );
}
