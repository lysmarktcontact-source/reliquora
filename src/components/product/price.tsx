import { formatMoney, type Money } from "@/lib/pricing";

export function Price({ money, locale, className = "" }: { money: Money; locale: string; className?: string }) {
  return <span className={`tabular-nums ${className}`}>{formatMoney(money, locale)}</span>;
}
