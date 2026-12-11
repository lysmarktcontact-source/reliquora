import Link from "next/link";
import { siteConfig } from "@/config/site";

export function DemoBanner() {
  if (!siteConfig.demoMode) return null;
  return (
    <div className="bg-charcoal-900 text-ivory-50">
      <p className="container-page py-2 text-center text-[0.72rem] tracking-wide">
        Preview store: catalogue items are demonstration listings and live orders stay disabled until payments and inventory are configured.{" "}
        <Link href="/about#preview" className="text-gold-400 underline underline-offset-2">
          Learn more
        </Link>
      </p>
    </div>
  );
}
