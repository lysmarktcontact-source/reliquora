import Link from "next/link";
import { siteConfig } from "@/config/site";

export function DemoBanner() {
  if (!siteConfig.demoMode) return null;
  return (
    <div className="bg-sea-700 text-sand-50">
      <p className="container-page py-2 text-center text-[0.72rem] tracking-wide">
        Preview store: products are sample listings and orders can&apos;t be placed yet.{" "}
        <Link href="/about#preview" className="underline underline-offset-2">Learn more</Link>
      </p>
    </div>
  );
}
