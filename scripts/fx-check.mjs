// Compares the fixed reference rates in src/config/markets.ts with today's ECB rates.
// Usage: npm run fx:check   (read-only; prints drift, changes nothing)
import { readFile } from "node:fs/promises";

const src = await readFile(new URL("../src/config/markets.ts", import.meta.url), "utf8");
const configured = Object.fromEntries([...src.matchAll(/(\w{3}): \{ code: "\w{3}", rateFromEur: ([\d.]+)/g)].map((m) => [m[1], Number(m[2])]));
const xml = await (await fetch("https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml")).text();
const date = /time='([^']+)'/.exec(xml)?.[1];
console.log(`ECB reference rates of ${date}\n`);
for (const [code, rate] of Object.entries(configured)) {
  if (code === "EUR") continue;
  const ecb = Number(new RegExp(`currency='${code}' rate='([\\d.]+)'`).exec(xml)?.[1]);
  const drift = ((ecb - rate) / rate) * 100;
  console.log(`${code}  configured ${rate.toString().padEnd(9)} ECB ${String(ecb).padEnd(9)} drift ${drift >= 0 ? "+" : ""}${drift.toFixed(2)}%${Math.abs(drift) > 3 ? "  ← review prices" : ""}`);
}
