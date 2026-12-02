"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="container-page max-w-xl py-28 text-center">
      <h1 className="text-4xl">Something went wrong</h1>
      <p className="mt-4 text-stone-600">Sorry — we couldn&apos;t load this page. Please try again.</p>
      {error.digest && <p className="mt-2 text-xs text-stone-400">Reference: {error.digest}</p>}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">Try again</button>
        <Link href="/" className="btn btn-secondary">Home</Link>
      </div>
    </div>
  );
}
