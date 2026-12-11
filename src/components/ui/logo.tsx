import { siteConfig } from "@/config/site";

/** Reliquora wordmark with a minimal vault / relic mark. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 28 28" aria-hidden="true" className="h-[1.35rem] w-[1.35rem] shrink-0 text-gold-500">
        <rect x="5" y="8" width="18" height="14" rx="1" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M9 8V6.5A5 5 0 0 1 19 6.5V8" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="14" cy="15" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <path d="M14 17.2v2.3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
      <span className="font-display text-[1.65rem] leading-none tracking-[-0.03em] text-ink-900">
        {siteConfig.wordmark}
      </span>
    </span>
  );
}
