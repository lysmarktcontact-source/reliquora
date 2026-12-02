import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import { register } from "../actions";
import { AuthForm } from "../auth-form";

export const metadata: Metadata = { title: "Create account", robots: { index: false, follow: false } };

export default async function RegisterPage({ searchParams }: PageProps<"/account/register">) {
  if (await getCurrentUser()) redirect("/account");
  const next = (await searchParams).next;
  return (
    <div className="container-page max-w-md py-16">
      <h1 className="text-4xl">Create an account</h1>
      <p className="mt-2 text-sm text-stone-600">Keep track of your orders in one place.</p>
      <div className="mt-8">
        {isDatabaseConfigured() ? <AuthForm action={register} mode="register" next={typeof next === "string" ? next : undefined} /> : <p className="text-sm text-stone-600">Customer accounts aren&apos;t available yet.</p>}
      </div>
      <p className="mt-6 text-xs leading-relaxed text-stone-500">
        By creating an account you agree to our <Link href="/terms" className="underline">Terms</Link>. We process your data as described in our <Link href="/privacy" className="underline">Privacy Policy</Link>.
      </p>
      <p className="mt-4 text-sm text-stone-600">Already have an account? <Link href="/account/login" className="underline underline-offset-2">Sign in</Link></p>
    </div>
  );
}
