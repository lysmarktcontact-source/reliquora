import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import { requestPasswordReset } from "../actions";
import { ForgotForm } from "./forgot-form";

export const metadata: Metadata = { title: "Reset password", robots: { index: false, follow: false } };

export default async function ForgotPasswordPage() {
  if (await getCurrentUser()) redirect("/account");
  return (
    <div className="container-page max-w-md py-16">
      <h1 className="text-4xl">Reset password</h1>
      <p className="mt-2 text-sm text-stone-600">
        Enter the email for your Reliquora account. If it exists, we prepare a one-hour reset link.
      </p>
      <div className="mt-8">
        {isDatabaseConfigured() ? (
          <ForgotForm action={requestPasswordReset} />
        ) : (
          <p className="text-sm text-stone-600">Customer accounts aren&apos;t available yet.</p>
        )}
      </div>
      <p className="mt-6 text-sm text-stone-600">
        <Link href="/account/login" className="underline underline-offset-2">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
