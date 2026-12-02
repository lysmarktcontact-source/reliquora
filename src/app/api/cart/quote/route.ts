import { NextResponse } from "next/server";
import { z } from "zod";
import { cartItemsSchema, quoteCart } from "@/lib/cart";
import { getMarket } from "@/lib/market";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const body = z.object({ items: cartItemsSchema });

export async function POST(req: Request) {
  if (!rateLimit(`quote:${await clientIp()}`, 120, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = body.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Invalid cart" }, { status: 400 });
  const market = await getMarket();
  return NextResponse.json(quoteCart(parsed.data.items, market), { headers: { "cache-control": "no-store" } });
}
