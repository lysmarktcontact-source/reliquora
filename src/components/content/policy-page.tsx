import { siteConfig } from "@/config/site";
import { Breadcrumbs } from "../ui/breadcrumbs";

export function PolicyPage({ title, path, updated, intro, children }: { title: string; path: string; updated: string; intro?: string; children: React.ReactNode }) {
  return (
    <div className="container-page max-w-3xl py-12">
      <Breadcrumbs items={[{ name: title, href: path }]} />
      <h1 className="mt-6 text-4xl md:text-5xl">{title}</h1>
      <p className="mt-3 text-sm text-stone-500">Last updated {updated}</p>
      {siteConfig.demoMode && (
        <p className="mt-6 rounded-sm border border-clay-400/50 bg-clay-400/10 px-4 py-3 text-sm text-ink-800">
          Draft for the preview store. Have this page reviewed by a legal professional and complete the company details before launch.
        </p>
      )}
      {intro && <p className="mt-8 text-lg leading-relaxed text-ink-800">{intro}</p>}
      <div className="prose-page mt-8">{children}</div>
    </div>
  );
}

/** Shows a value or a clearly-marked gap — never invented data. */
export function Detail({ value, missing = "to be added" }: { value?: string; missing?: string }) {
  return value ? <>{value}</> : <span className="rounded bg-sand-200 px-1.5 text-stone-600">[{missing}]</span>;
}
