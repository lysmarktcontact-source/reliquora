import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import { completePasswordReset } from "../actions";
import { ResetForm } from "./reset-form";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false, follow: false } };

export default async function ResetPasswordPage({ searchParams }: PageProps<"/account/reset">) {
  if (await getCurrentUser()) redirect("/account");
  const token = (await searchParams).token;
  const tokenValue = typeof token === "string" ? token : "";

  return (
    <div className="container-page max-w-md py-16">
      <h1 className="text-4xl">Choose a new password</h1>
      <p className="mt-2 text-sm text-stone-600">Use at least 10 characters. The reset link expires after one hour.</p>
      <div className="mt-8">
        {!tokenValue ? (
          <p className="text-sm text-stone-600">
            Missing reset token.{" "}
            <Link href="/account/forgot" className="underline underline-offset-2">
              Request a new link
            </Link>
            .
          </p>
        ) : isDatabaseConfigured() ? (
          <ResetForm action={completePasswordReset} token={tokenValue} />
        ) : (
          <p className="text-sm text-stone-600">Customer accounts aren&apos;t available yet.</p>
        )}
      </div>
    </div>
  );
}
