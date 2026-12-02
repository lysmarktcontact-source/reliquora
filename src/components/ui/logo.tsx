import { siteConfig } from "@/config/site";

/** Wordmark with a small sun-over-the-bay mark ("alma" = soul, "vik" = bay). */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg viewBox="0 0 28 28" aria-hidden="true" className="h-6 w-6 shrink-0">
        <circle cx="14" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M3 19.5c2.2 0 2.2 1.6 4.4 1.6s2.2-1.6 4.4-1.6 2.2 1.6 4.4 1.6 2.2-1.6 4.4-1.6 2.2 1.6 4.4 1.6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <span className="font-display text-[1.55rem] leading-none tracking-[-0.02em]">{siteConfig.wordmark}</span>
    </span>
  );
}
