import type { Metadata } from "next";
import { WishlistClient } from "./wishlist-client";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false, follow: false } };

export default function WishlistPage() {
  return (
    <div className="container-page pt-10">
      <h1 className="text-4xl md:text-5xl">Wishlist</h1>
      <p className="mt-3 text-sm text-stone-600">Saved on this device.</p>
      <WishlistClient />
    </div>
  );
}
