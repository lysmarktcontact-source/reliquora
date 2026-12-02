import type { Metadata } from "next";
import { CartPageClient } from "./cart-client";

export const metadata: Metadata = { title: "Cart", robots: { index: false, follow: false } };

export default function CartPage() {
  return (
    <div className="container-page pt-10">
      <h1 className="text-4xl md:text-5xl">Your cart</h1>
      <CartPageClient />
    </div>
  );
}
