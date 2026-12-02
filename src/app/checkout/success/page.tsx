import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Clock } from "lucide-react";
import { getStripe } from "@/lib/stripe";
import { ClearCartOnSuccess } from "./clear-cart";

export const metadata: Metadata = { title: "Order confirmation", robots: { index: false, follow: false } };

/**
 * Confirmation page. It only *reads* the Checkout Session from Stripe to show the
 * real payment status; it never marks orders as paid (the webhook does that).
 */
export default async function SuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  const sid = (await searchParams).session_id;
  const stripe = getStripe();
  if (!stripe || typeof sid !== "string" || !/^cs_[A-Za-z0-9_]+$/.test(sid)) {
    return <Message title="Nothing to confirm" text="We couldn't find a payment for this page." />;
  }

  let session;
  try {
    session = await stripe.checkout.sessions.retrieve(sid);
  } catch {
    return <Message title="Nothing to confirm" text="We couldn't find a payment for this page." />;
  }

  const reference = session.metadata?.reference ?? "";
  const paid = session.payment_status === "paid";
  const total = session.amount_total ?? 0;
  const currency = (session.currency ?? "eur").toUpperCase();

  return (
    <div className="container-page max-w-2xl py-20 text-center">
      {paid ? <CheckCircle2 className="mx-auto h-12 w-12 text-success" aria-hidden="true" /> : <Clock className="mx-auto h-12 w-12 text-clay-500" aria-hidden="true" />}
      <h1 className="mt-6 text-4xl md:text-5xl">{paid ? "Thank you for your order" : "Payment processing"}</h1>
      <p className="mt-4 text-stone-600">
        {paid
          ? `Your order ${reference} is confirmed. A receipt has been sent to ${session.customer_details?.email ?? "your email"}.`
          : `We're waiting for your payment to be confirmed. We'll email you as soon as order ${reference} is paid.`}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn btn-primary">Continue shopping</Link>
        <Link href="/account" className="btn btn-secondary">Your account</Link>
      </div>
      {paid && <ClearCartOnSuccess transactionId={reference} value={total / 100} currency={currency} />}
    </div>
  );
}

function Message({ title, text }: { title: string; text: string }) {
  return (
    <div className="container-page max-w-2xl py-24 text-center">
      <h1 className="text-4xl">{title}</h1>
      <p className="mt-4 text-stone-600">{text}</p>
      <Link href="/shop" className="btn btn-primary mt-8">Back to the shop</Link>
    </div>
  );
}
