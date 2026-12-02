# Almavik — storefront

A premium e-commerce storefront for **Almavik**, a European homeware brand (stoneware, linen, candles, glass, woven pieces).
Built with Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Drizzle ORM / PostgreSQL and Stripe Checkout.

> **Status: preview.** The catalogue is a clearly labelled **demo catalogue** and ordering is disabled until you configure
> payments, a database and your company details. Nothing is charged or simulated.

---

## 1. Brand & domain research (2 December 2026)

Checked with the Vercel domain registry API (read-only); `.com` cross-checked against Verisign WHOIS.
Nothing was purchased. Re-check right before you register.

| Rank | Name | Idea | .com | .store | .shop |
|---|---|---|---|---|---|
| 1 | Almavik | *alma* (soul, Spanish) + *vik* (bay, Scandinavian) | free | free | free |
| 2 | Mirevik | *vik* (bay) | free | free | free |
| 3 | Luneholm | moon + small island | free | free | free |
| 4 | Vesterlin | west + linen | free | free | free |
| 5 | Lovenka | invented | free | free | free |
| 6 | Novalinne | new + linen | free | free | free |
| 7 | Ternavi | from *tern*, the sea bird | free | free | free |
| 8 | Evrolin | Europe + *lin* | free | free | free |
| 9 | Kalvika | invented, Nordic sound | free | free | free |
| 10 | Hyllavo | *hylla* (shelf, Swedish) | free | free | free |

**Chosen: Almavik** (AL-ma-vik). Short, spelled as it sounds, warm in meaning and not tied to one product type.
The site was first built as "Havlune"; the project folder and Vercel project still use that name.
**No trademark search was done**: check EUIPO eSearch and TMview before registering.

Name, wordmark, domain and contact details live in `src/config/site.ts`. The name's story is in `src/app/page.tsx` and `src/app/about/page.tsx`.

---

## 2. Local development

Requirements: Node.js ≥ 20.9 (this machine has Node 24 LTS in `~/.local/node/bin` — add it to your `PATH`).

```bash
export PATH="$HOME/.local/node/bin:$PATH"
cd ~/havlune
cp .env.example .env.local      # then edit
npm install
npm run dev                     # http://localhost:3000
```

Without `DATABASE_URL`, development uses an embedded PostgreSQL (**PGlite**) stored in `./.data/pglite` and migrated
automatically, so accounts and the contact form work out of the box. It is never used on Vercel.

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run check` | Lint + type-check + production build |
| `npm run db:generate` | Create a SQL migration after editing `src/lib/db/schema.ts` |
| `npm run db:migrate` | Apply migrations to `DATABASE_URL` |
| `npm run fx:check` | Compare the fixed exchange rates with today's ECB rates (read-only) |

To test payments locally: put Stripe **test** keys in `.env.local`, then run
`stripe listen --forward-to localhost:3000/api/webhooks/stripe` and copy the `whsec_…` secret into `STRIPE_WEBHOOK_SECRET`.

---

## 3. Deploying to Vercel

1. Push this folder to a Git repository (GitHub/GitLab/Bitbucket) and **Import** it in Vercel. Framework preset: Next.js (auto-detected).
2. **Database:** Vercel → Storage / Marketplace → add Postgres (e.g. Neon). It sets `DATABASE_URL`.
   Run the migrations once against it: `DATABASE_URL=… npm run db:migrate`.
3. **Environment variables:** add everything from `.env.example` you need (Production + Preview).
   Set `NEXT_PUBLIC_SITE_URL=https://almavik.com` for Production.
4. **Stripe:** create a webhook endpoint `https://<your-domain>/api/webhooks/stripe` with the events
   `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`,
   `checkout.session.expired`, `charge.refunded`; copy its signing secret to `STRIPE_WEBHOOK_SECRET`.
5. **Domain:** after you've registered it, add it under Project → Settings → Domains and follow the DNS instructions.
6. Deploy. Preview deployments are automatically `noindex` (see `src/app/robots.ts`).

---

## 4. How it works

### Project structure
```
src/
  config/        site.ts (brand, contact, company) · markets.ts (countries, currencies, FX, shipping) · integrations.ts
  data/          demo-products.ts (DEMO catalogue) · images.ts · types.ts
  lib/           catalog · pricing · cart (server pricing) · market · auth · db/ · stripe · orders · merchant-feed · rate-limit
  app/           routes (shop, products, cart, checkout, account, wishlist, policies, feeds, api)
  components/    layout, product, cart, shop, consent, content, ui
  stores/        client cart & wishlist (localStorage)
  proxy.ts       country detection (Next.js 16 "proxy", formerly middleware)
drizzle/         SQL migrations
```

### Currency & country
- Country resolution: `?country=XX` → saved cookie → Vercel IP geolocation → `DEFAULT_COUNTRY` (DE). Customers can change it any time (header, footer, checkout).
- **Price book strategy:** EUR base prices are converted with fixed ECB reference rates and rounded to local price points
  (`319 kr`, `£24`, `CHF 26`). Override any product per currency with `priceOverrides`. The same function prices the
  storefront, the cart, Stripe Checkout and the Merchant Center feed, so they always agree.
- EU prices include VAT (single VAT-inclusive price; register for EU OSS). UK, Switzerland and Norway show "import duties may apply".

### Orders & payments
- The browser only sends product ids + quantities; the server re-prices everything.
- Checkout creates a `pending_payment` order, then a Stripe Checkout Session (address + payment on Stripe).
- **Only the verified Stripe webhook marks orders as paid.** The success page just reads the real session status.
- Checkout is disabled unless Stripe key, webhook secret and database are all configured. Demo products can only be bought in Stripe **test** mode.
- Order statuses: `pending_payment → paid → fulfilled`, or `cancelled` / `refunded`. Use the Stripe Dashboard and the `orders` table for fulfilment until you add an admin UI.

### Accounts
scrypt password hashing, random session tokens (only SHA-256 hashes stored), HttpOnly/Secure/SameSite cookies,
rate-limited sign-in/registration, constant-time login responses, same-origin redirect checks.

### SEO & Google Merchant Center
- Per-page metadata, canonical URLs, Open Graph, `sitemap.xml` (with images), `robots.txt`.
- JSON-LD: Organization, WebSite (search), BreadcrumbList, Product with Offer, shipping details and return policy.
- Feeds: **`/feeds/google/<country>.xml`** (e.g. `/feeds/google/de.xml`, `/se.xml`, `/gb.xml`) — RSS 2.0 with price, availability,
  shipping, brand, `identifier_exists=no` when no GTIN/MPN exists (none are invented). Product links carry `?country=XX` so the
  landing page shows the same currency as the feed. Demo products are excluded unless `FEED_INCLUDE_DEMO=true`.
- Verify the `googleProductCategory` values against Google's taxonomy before submitting.

### Privacy & tracking
- GA4 / Google Ads are **off** unless their IDs are set. The consent banner only appears when something non-essential is configured,
  offers equal "Reject all" / "Accept all", and the Google tag (Consent Mode v2) loads only after opt-in.
- Purchase / conversion events fire on the confirmation page only for paid sessions and only with consent.

### Security
CSP and security headers (`next.config.ts`), zod validation on every server input, rate limiting, Stripe signature
verification, no secrets in client bundles (only `NEXT_PUBLIC_*` IDs are public). The in-memory rate limiter is per
instance — for strict limits use Upstash Redis from the Vercel Marketplace.

---

## 5. What still needs you

| Item | Where |
|---|---|
| Register the domain (almavik.com + optionally .eu/.de) and run a trademark search | registrar / EUIPO |
| Company details: legal name, address, registration no., VAT ID, representative | `src/config/site.ts` → `business` |
| Support mailbox (currently `haveluncontact@gmail.com`; switch to a domain mailbox once you own one) | `src/config/site.ts` |
| Real products, prices, stock, photography, GTINs | replace `src/data/demo-products.ts` (or connect a DB/CMS in `src/lib/catalog.ts`) |
| Real shipping rates, handling time, free-shipping thresholds | `src/config/markets.ts` |
| Stripe account, keys, webhook; enable payment methods (cards, iDEAL, Bancontact, Klarna…) in the Stripe Dashboard | Vercel env vars |
| PostgreSQL database + run migrations | Vercel Marketplace |
| Contact form email via Resend (verified sending domain) | `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` |
| Google Analytics 4 / Google Ads IDs, Search Console verification | `NEXT_PUBLIC_*` env vars |
| Google Merchant Center: verify & claim the domain, add the feed URL(s), configure shipping/returns in MC | merchant.google.com |
| Legal review of Terms, Privacy, Returns, Cookies, Legal notice; EU OSS VAT registration | lawyer / tax adviser |
| Order notification emails & an admin/fulfilment view (Stripe sends receipts meanwhile) | next development step |
| Set `NEXT_PUBLIC_DEMO_MODE=false` when live | Vercel env vars |

### Image credits
Demo photography is from [Unsplash](https://unsplash.com/license) (free for commercial use); each product page credits the
photographer. The photos illustrate the product type — replace them with photos of your actual products before launch.
