import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { getCheckoutAvailability } from "@/lib/stripe";
import { CheckoutClient } from "./checkout-client";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default async function CheckoutPage() {
  const [availability, user] = [getCheckoutAvailability(), await getCurrentUser()];
  return (
    <div className="container-page max-w-5xl pt-10">
      <h1 className="text-4xl md:text-5xl">Checkout</h1>
      <CheckoutClient availability={availability} signedInAs={user?.email ?? null} />
    </div>
  );
}
