import "server-only";
import { randomInt } from "node:crypto";
import { desc, eq, inArray, or } from "drizzle-orm";
import { getDb, schema } from "../db";

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function newOrderReference(): string {
  let s = "";
  for (let i = 0; i < 6; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return `HV-${s}`;
}

export async function getOrdersForUser(userId: string, email: string) {
  const db = await getDb();
  if (!db) return [];
  const orders = await db
    .select()
    .from(schema.orders)
    .where(or(eq(schema.orders.userId, userId), eq(schema.orders.email, email)))
    .orderBy(desc(schema.orders.createdAt))
    .limit(50);
  const visible = orders.filter((o) => o.status !== "pending_payment" && o.status !== "cancelled");
  if (!visible.length) return [];
  const items = await db
    .select()
    .from(schema.orderItems)
    .where(inArray(schema.orderItems.orderId, visible.map((o) => o.id)));
  const byOrder = new Map<string, schema.OrderItem[]>();
  for (const it of items) byOrder.set(it.orderId, [...(byOrder.get(it.orderId) ?? []), it]);
  return visible.map((o) => ({ ...o, items: byOrder.get(o.id) ?? [] }));
}
