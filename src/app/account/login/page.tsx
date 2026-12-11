import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import { login } from "../actions";
import { AuthForm } from "../auth-form";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: PageProps<"/account/login">) {
  if (await getCurrentUser()) redirect("/account");
  const next = (await searchParams).next;
  const nextPath = typeof next === "string" ? next : undefined;
  return (
    <div className="container-page max-w-md py-16">
      <h1 className="text-4xl">Sign in</h1>
      <p className="mt-2 text-sm text-stone-600">View your orders and check out faster.</p>
      <div className="mt-8">
        {isDatabaseConfigured() ? <AuthForm action={login} mode="login" next={nextPath} /> : <p className="text-sm text-stone-600">Customer accounts aren&apos;t available yet.</p>}
      </div>
      <p className="mt-6 text-sm text-stone-600">
        New here?{" "}
        <Link href={`/account/register${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ""}`} className="underline underline-offset-2">
          Create an account
        </Link>
        {" · "}
        <Link href="/account/forgot" className="underline underline-offset-2">
          Forgot password?
        </Link>
      </p>
    </div>
  );
}
