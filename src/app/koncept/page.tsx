import type { Metadata } from "next";
import Image from "next/image";
import { concepts } from "@/data/concepts";

export const metadata: Metadata = {
  title: "Koncept: värmekollektion",
  description: "Designkoncept från Almavik. Inte till salu.",
  alternates: { canonical: "/koncept" },
  robots: { index: false, follow: false },
};

export default function ConceptPage() {
  return (
    <div lang="sv" className="container-page py-14">
      <header className="max-w-2xl">
        <p className="eyebrow">Designkoncept</p>
        <h1 className="mt-4 text-4xl md:text-5xl">Almavik värmekollektion</h1>
        <p className="mt-6 rounded-sm bg-sand-100 p-5 text-sm leading-relaxed text-ink-800">
          <strong>Koncept, inte till salu.</strong> Produkterna har inte tillverkats, testats eller certifierats. Bilderna är 3D-renderingar.
          Texter, mått och material beskriver designmål och kan ändras.
        </p>
      </header>
      <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {concepts.map((c, i) => (
          <li key={c.name}>
            <div className="relative aspect-square overflow-hidden rounded-sm bg-sand-100">
              <Image src={c.image} alt={`3D-rendering av konceptet ${c.name}`} fill priority={i < 2} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
              <span className="absolute left-3 top-3 rounded-full bg-ink-900 px-2.5 py-1 text-[0.68rem] font-medium tracking-wide text-sand-50">Koncept, inte till salu</span>
            </div>
            <h2 className="mt-4 text-2xl">{c.name}</h2>
            <p className="mt-1 text-xs text-stone-500">{c.type}</p>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">{c.text}</p>
            <p className="mt-3 text-xs leading-relaxed text-stone-500">Designmål: {c.size}. {c.material}. {c.colour}.</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
