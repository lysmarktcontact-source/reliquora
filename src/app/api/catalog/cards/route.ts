import { NextResponse, type NextRequest } from "next/server";
import { getProductsByIds, isPurchasable } from "@/lib/catalog";
import { getMarket } from "@/lib/market";
import { priceFor } from "@/lib/pricing";

/** Lightweight product summaries for client-side lists (wishlist). */
export async function GET(req: NextRequest) {
  const ids = (req.nextUrl.searchParams.get("ids") ?? "").split(",").filter(Boolean).slice(0, 100);
  const market = await getMarket();
  const byId = new Map(getProductsByIds(ids).map((p) => [p.id, p]));
  const cards = ids
    .map((id) => byId.get(id))
    .filter((p) => p !== undefined)
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      colour: p.colour,
      material: p.material,
      image: { src: p.images[0].src, alt: p.images[0].alt },
      price: priceFor(p, market.currency),
      available: isPurchasable(p),
    }));
  return NextResponse.json({ cards }, { headers: { "cache-control": "no-store" } });
}
