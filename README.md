# Reliquora — premium collectibles storefront

European boutique storefront for **Reliquora**: high-ticket anime resin statues, limited collectibles, and graded / sealed Pokémon products.

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Drizzle ORM / PostgreSQL and Stripe Checkout. Shopify is not used.

> **Status: preview.** The catalogue is a clearly labelled **demonstration catalogue**. Checkout stays disabled until you configure payments, a database and verified inventory. Demonstration products are excluded from Google Merchant Center feeds by default.

---

## 1. Brand & domain research (11 December 2026)

Checked with [dotsweep](https://dotsweep.com) (registry/DNS-backed). Nothing was purchased. Re-check right before you register.

| Rank | Name | Idea | .com | .store | .shop |
|---|---|---|---|---|---|
| 1 | **Reliquora** | *reliquary* + luminous ending — vault for precious pieces | **available** (certain) | available (certain) | available (estimated) |
| 2 | Aurevault | aura / gold + vault | taken | available | available (estimated) |
| 3 | Orivane | invented premium sound | taken | taken | available (estimated) |
| 4 | Arcanest | arcane + nest | taken | taken | available (estimated) |
| 5 | Senkai | Japanese-inspired “worlds” | taken | taken | taken |
| 6 | Primora | premium + ora | taken | taken | taken |
| 7 | Kaelith | invented | taken | taken | taken |
| 8 | Velora | invented | taken | taken | taken |
| 9 | Lumivault | light + vault | taken | taken | taken |
| 10 | Gravora | grade + ora | taken | taken | taken |

**Chosen: Reliquora** (reh-lih-KWOH-rah). Short, international, collector-fitting, and the strongest verified `.com` among the shortlist.

Name, wordmark, domain and contact details live in `src/config/site.ts`. Markets / currencies live in `src/config/markets.ts`.

**No trademark search was done** — check EUIPO eSearch and TMview before registering.

---

## 2. Local development

Requirements: Node.js ≥ 20.9.

```bash
export PATH="$HOME/.local/node/bin:$PATH"
cd ~/havlune
cp .env.example .env.local      # then edit
npm install
npm run dev                     # http://localhost:3000
```

Without `DATABASE_URL`, development uses embedded PostgreSQL (**PGlite**) in `./.data/pglite` and migrates automatically.

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run check` | Lint + type-check + production build |
| `npm run db:generate` | Create a SQL migration after editing `src/lib/db/schema.ts` |
| `npm run db:migrate` | Apply migrations to `DATABASE_URL` |
| `npm run fx:check` | Compare fixed exchange rates with today's ECB rates (read-only) |

Admin: `/admin` requires a signed-in user with `role = admin` (server-side). Profit calculator: `/admin/profit`.

---

## 3. Deploying to Vercel

1. Push this branch to GitHub and Import in Vercel (Next.js preset). Prefer a non-production branch until you intentionally replace any live Almavik deployment.
2. Add Postgres (e.g. Neon). Run `DATABASE_URL=… npm run db:migrate`.
3. Set environment variables from `.env.example` (Production + Preview). Set `NEXT_PUBLIC_SITE_URL=https://reliquora.com` for Production once the domain is ready.
4. Stripe webhook → `https://<domain>/api/webhooks/stripe` with checkout/refund events; set `STRIPE_WEBHOOK_SECRET`.
5. Register `reliquora.com` yourself, then attach it in Vercel → Domains.
6. Merchant Center feeds: `/feeds/google/de.xml`, `/fr.xml`, `/gb.xml`, `/es.xml`, `/it.xml`, `/nl.xml`, `/no.xml`. Demo catalogue is included until you set `FEED_INCLUDE_DEMO=false` with real stock.

---

## 4. Architecture

```
src/
  config/        site.ts · markets.ts · integrations.ts
  data/          demo-products.ts (DEMO catalogue) · images.ts · types.ts
  lib/           catalog · pricing · profit · cart · auth · admin · db/ · stripe · orders · merchant-feed · i18n · suppliers
  app/           storefront routes + /admin + feeds + api
  components/    layout, product, cart, shop, consent, content, ui
  stores/        client cart & wishlist (localStorage)
```

### Currency & countries
- Active markets: **DE, FR, GB, ES, IT, NL, NO**
- EUR for Eurozone, GBP for the UK, NOK for Norway
- Fixed ECB reference price book so storefront, cart, Stripe and Merchant feeds always match

### What still needs your credentials
- Domain registration + trademark check
- Company legal details (VAT, registration, representative)
- Stripe live/test keys + webhook secret
- Production Postgres
- Real supplier inventory (no invented stock)
- Google Merchant Center / Ads IDs + consent configuration
- Promote an admin user (`users.role = 'admin'`)

### Legal pages
Policy templates are included for shipping, returns, privacy, cookies, terms and legal notice. Have a qualified professional review them before trading.
