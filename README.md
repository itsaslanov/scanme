<p align="center">
  <img src="https://github.com/user-attachments/assets/8a488489-c00c-435e-8e9a-7c57918c52b5" alt="Oaziz Menu: a free QR menu for restaurants in Korea" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/itsaslanov/scanme/actions/workflows/ci.yml"><img src="https://github.com/itsaslanov/scanme/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="https://scan.oaziz.cc"><img src="https://img.shields.io/github/deployments/itsaslanov/scanme/Production?label=deploy&logo=vercel&logoColor=white" alt="Production deployment" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma" alt="Prisma 7" />
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL" />
</p>

<p align="center">
  <a href="https://scan.oaziz.cc"><strong>Live: scan.oaziz.cc</strong></a>
</p>

---

Oaziz Menu puts a restaurant's menu behind one QR code. A guest scans it at the table, picks a language and sees every dish translated, with photos, prices, spice levels, diet tags and allergens. They build an order on their phone and show it to the staff in the restaurant's own language. The owner manages the menu from a simple panel, and every saved dish is translated automatically in the background.

It is one Next.js app with three parts by path: the guest menu, the owner panel and a super admin console. The bare address (`/`) opens `/qr`, every restaurant's table card.

## Features

**For guests** (`/menu/<slug>`, no login)
- Language screen on the first scan (English, Korean, Uzbek, Russian, Chinese), remembered for the next restaurant
- Menu in the chosen language at `/menu/<slug>/<lang>`, with the original name under each translated one ("Samgyeopsal · 삼겹살")
- Chef's picks, a data-based "Popular" badge, search, and filters (vegetarian, no pork, not spicy)
- Dish details with photo, ingredients, spice level and allergens
- An order list kept on the phone, and a staff view that shows it in the restaurant's menu language
- Language switch on the menu itself, from a bottom sheet

**For restaurant owners** (`/owner`)
- Sign up (creates the restaurant), log in, forgot password, change password. Email and password only
- Panel in Korean (default) or English, switched in the sidebar and on the sign-in pages
- Menu editor: categories and dishes, drag to reorder, sold-out switch, photos, signature dishes, spice level, diet tags and allergens
- QR page: the restaurant's QR code and a printable table card (PNG, SVG, PDF), scans this month, top guest language, and the most popular dishes
- Restaurant info: name, cuisine, phone, address, cover and logo, opening hours and break time
- Settings: what guests see (photos, tags, allergens, spice, sold-out dishes), name, password, deleting the restaurant

**Super admin** (`/admin`, English)
- Overview: restaurants, dishes, menu scans with trends, weekly sign-ups and guest languages
- Restaurants list with search and filters; suspend, unsuspend or delete a restaurant
- Platform switches: open sign-ups, AI auto-translation, maintenance mode
- Account settings with 2-step verification (authenticator app and backup codes) and active sessions

**Behind the scenes**
- Automatic translation with Gemini after each save, with a shared translation memory so the same text is translated once
- Guest analytics (scans, dish views, adds, orders shown) without storing IPs
- Rate limits on every sign-in and password form
- `/qr` test page: every restaurant's table card; a card opens that restaurant's menu

## Tech stack

| Layer | Tech |
| --- | --- |
| Framework | Next.js 16 (App Router, Cache Components, Server Actions), React 19, TypeScript |
| Styling | Tailwind CSS 4 with design tokens, Lucide icons |
| Data | PostgreSQL on Supabase (or a local `prisma dev` database), Prisma 7 with the `pg` adapter |
| Auth | Better Auth: email and password; TOTP 2-step for admins |
| Translation | Gemini (Google AI Studio, free tier) |
| Photos | Supabase Storage (or `./uploads` locally) |
| QR codes | qrcode.react, with PNG, SVG and PDF export in the browser |
| Hosting | Vercel |

## How it works

```
Guest phone ── scan QR ──▶ /menu/<slug> ──▶ /menu/<slug>/<lang>  (cached page per restaurant and language)
     │                                              │
     └── analytics (sendBeacon) ──▶ /api/events     │
                                                    ▼
Owner browser ──▶ /owner ── Server Actions ──▶ Next.js ──▶ Postgres (Supabase) via Prisma
Admin browser ──▶ /admin ─────────────────────────┤
                                                    ├──▶ Gemini: translates after each save, in the background
                                                    └──▶ Supabase Storage: dish photos, covers, logos
```

Guest pages depend only on their URL, so each restaurant and language is rendered once, cached, and rebuilt only when that restaurant changes (an owner edit, a new translation, a status change from the admin). The guest's language is in the URL; a cookie only remembers it so the next scan can skip the language screen.

Every write goes through a Server Action that checks the session and the role first. Owner and admin sign-ins use separate cookies, so an owner can never open `/admin`. Translation never runs for guests: owners' saves trigger it after the response, and guests only read stored translations.

### Sign-in and security

[Better Auth](https://better-auth.com), set up in [`lib/auth.ts`](lib/auth.ts), runs as two instances over the same tables: owners and admins. Pages and Server Actions check the session through [`lib/data/session.ts`](lib/data/session.ts); [`proxy.ts`](proxy.ts) only redirects signed-out visitors as a fast first step. Passwords are stored as scrypt hashes.

Better Auth's own rate limiter only runs on its HTTP route, which this app doesn't use, so [`lib/rate-limit.ts`](lib/rate-limit.ts) limits the forms instead, with counters in Postgres:

| What | Limit |
| --- | --- |
| Wrong password, per account (owner and admin) | 10 per 15 min; a successful sign-in resets it |
| Wrong password, per IP | 30 per 15 min |
| Wrong 2-step code, per IP | 15 per 15 min (Better Auth also locks the account after 10) |
| Sign-ups, per IP | 5 per hour |
| Reset-link requests | 10 per 15 min per IP; 3 per hour per email (extra requests get the usual "sent" answer but no link) |
| Invalid reset links, per IP | 10 per 15 min |
| Wrong current password when signed in | 5 per 15 min per user |
| Translation runs, per owner | 30 per hour |
| Translation runs, per restaurant | 60 per day |
| Restaurant names romanized at sign-up, per IP | 10 per hour |

The translation limits count only runs that call Gemini; a save that joins a run already going doesn't count, and work a blocked run would have done waits for the next one.

[`lib/translate/caps.ts`](lib/translate/caps.ts) also caps what one run sends to Gemini. The text caps match what the owner forms accept; dishes and categories over the per-run cap stay untranslated until the next run.

| Sent to Gemini | Cap |
| --- | --- |
| Dish name | 60 characters |
| Dish description | 500 characters |
| Category name | 30 characters |
| Restaurant name | 40 characters |
| Dishes per run | 100 |
| Categories per run | 50 |

The IP is the first `x-forwarded-for` entry, which Vercel sets. There is no email service yet: password reset links are written to the server log, and changing an email address is disabled. A lost admin password is reset with `npm run admin:password`.

On Supabase the migration `lock_supabase_data_api` turns on row level security for every table and removes the Data API roles' access, so user emails, password hashes and sessions can't be read through Supabase's public API.

### Translation

Code: [`lib/translate/`](lib/translate/).

- Owner saves omit the wait: Gemini translates in the background through `after()`. Every missing or out-of-date dish for the restaurant goes into one batched request (chunked and paced between chunks only past 25 items), and all pending category headings go in one batched request of their own. Until it arrives, guests see the original for a new dish and the previous translation for an edited one.
- Each dish name comes in the guest's script plus a short explanation in the hand-written demo data ("Samgyeopsal · Grilled pork belly"); automatic translations fill the translated name and description.
- Each translation stores a fingerprint of its source text, so only new or changed text is translated.
- Each item is translated into every guest language except the one it is written in, detected per item by script (`source.ts`), so an English or Russian dish on a Korean menu still gets Korean.
- One run per restaurant at a time, across server processes: a save that arrives during a run doesn't start a second one, it asks the active run for one follow-up pass (`run-guard.ts`).
- A reply is checked item by item. Valid items are saved even if others in the batch fail, and only the failed ones are asked for again.
- Every run's outcome is stored in the `TranslationRun` table (`status` pending/running/done/failed, `lastError`, `lastErrorAt`, `translated`, `failedItems`), so 429/503/parse failures don't vanish inside `after()`.
- **Translation memory** (`TranslationMemory` table): the same text ("소주 / 360ml", "음료") is sent to Gemini once and then copied, across all restaurants. Bump `MEMORY_VERSION` in `lib/translate/memory.ts` after a big prompt or model change.
- Requests are retried with backoff on `429`/`503` replies and malformed JSON; chunks stay inside the free tier's 15 requests per minute (`GEMINI_RPM` to tune).
- The admin's "AI auto-translation" switch turns it off. `npm run translate` catches up anything missing.
- New restaurants also get their name and area in Latin letters ("한옥 키친" → "Hanok Kitchen").

The owner panel's own text (Korean and English) is not machine translated: it lives in [`lib/i18n/owner/`](lib/i18n/owner/) (`ko.ts` is the source, `en.ts` must have every key).

### Analytics

The browser reports guest events with `navigator.sendBeacon` to `POST /api/events` ([`lib/data/events.ts`](lib/data/events.ts)); no IP or device is stored, and owners and admins aren't counted.

| Event | When |
| --- | --- |
| `scan` | A guest opens a menu (once per browser tab and restaurant) |
| `view` | A guest opens a dish |
| `add` | A guest adds a dish to their order |
| `shown` | A guest shows their order to staff |

[`lib/data/analytics.ts`](lib/data/analytics.ts) turns them into the owner's QR page stats and the admin dashboards. "Popular" dishes are the top 3 by adds over 30 days, with at least 5 adds each.

### Photos

Dish photos, covers and logos are stored as files, not in the database ([`lib/storage/`](lib/storage/)): in a public Supabase Storage bucket (`menu-images`) when `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set, otherwise in `./uploads`. The browser shrinks each photo first; the server checks it is a real JPEG, PNG or WebP under 1.5 MB and deletes the file it replaces.

## Getting started

**Requirements:** Node.js 20+. A [Supabase](https://supabase.com/) project is optional (local Postgres works without Docker), and so is a [Gemini](https://aistudio.google.com/) API key: without one, menus stay in their own language.

```bash
git clone https://github.com/itsaslanov/scanme.git
cd scanme
npm install                 # also runs prisma generate
cp .env.example .env        # then fill in your values
npm run db:dev              # local Postgres in the background (skip if you use Supabase)
npx prisma migrate deploy   # create the tables
npm run db:seed             # demo data, only into an empty database
npm run dev
```

- Guest menu: http://localhost:3000/menu/hanok-kitchen
- All restaurants' QR cards: http://localhost:3000/qr
- Owner panel: http://localhost:3000/owner
- Super admin: http://localhost:3000/admin

The seed creates a demo owner (`kim@hanokkitchen.kr`, restaurant Hanok Kitchen) and a demo admin (`azizbek@oaziz.kr`), both with the password in `DEMO_PASSWORD`, or a random one printed once if it isn't set.

### Environment variables

See [`.env.example`](.env.example) for the full list. The important ones:

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | Postgres connection string (Supabase: the session pooler, port 5432) |
| `DIRECT_URL` | optional | Connection for migrations when `DATABASE_URL` is a transaction pooler |
| `DATABASE_SSL_CA` | optional | Path to the database's CA certificate (`./supabase-ca.crt`) for verified SSL |
| `BETTER_AUTH_SECRET` | yes (production) | Signs sessions and encrypts 2-step secrets; changing it signs everyone out |
| `DEMO_PASSWORD` | optional | Password the seed gives the demo owner and admin |
| `GEMINI_API_KEY` | optional | Automatic menu translation (`GEMINI_MODEL`, `GEMINI_RPM` to tune) |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | optional | Photo storage on Supabase (`SUPABASE_BUCKET`, default `menu-images`) |
| `NEXT_PUBLIC_SITE_URL` | optional | Public address used in QR codes and reset links (defaults to the Vercel domain, then `http://localhost:3000`) |

To use Supabase for the database, set `DATABASE_URL` to its session pooler and `DATABASE_SSL_CA="./supabase-ca.crt"`, then run `npx prisma migrate deploy` and `npm run db:seed`. To scan the QR codes from a phone while developing, set `NEXT_PUBLIC_SITE_URL` to your computer's local network address.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (runs `prisma generate` first) |
| `npm start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run db:dev` | Start a local Postgres database in the background |
| `npm run db:migrate` | Create and apply a migration after editing `prisma/schema.prisma` |
| `npm run db:seed` | Load the demo data into an empty database (does nothing otherwise) |
| `npm run db:reset-demo` | **Wipe every table**, real accounts included, and reload the demo data |
| `npm run db:studio` | Browse the data in Prisma Studio |
| `npm run photos` | Create the Supabase bucket and move any images stored in the database into storage |
| `npm run translate` | Translate everything missing or out of date (`-- <slug>` for one restaurant) |
| `npm run admin:password -- <email>` | Give a super admin a new random password, saved to a file on the Desktop (`--disable-2fa` if their phone is lost, `--print` to show it instead) |

## Deployment

Oaziz Menu is built to run on Vercel. Import the repository, add the variables from `.env.example` in the project settings, and deploy from `main`. The `vercel-build` script runs `prisma migrate deploy`, seeds demo data into an empty database, then builds. The site must be served over HTTPS (Vercel does this).

Before real restaurants use it: change or remove the demo accounts, put `/qr` behind the admin login or remove it, and turn on 2-step verification for every admin.

## Project structure

```
app/
  menu/              Guest app: language screen, menu, order and staff view (/menu/<slug>/<lang>)
  owner/             Owner panel: sign-in pages and the panel (menu, QR, restaurant, settings)
  admin/             Super admin: overview, restaurants, settings
  qr/                Test page with every restaurant's table card
  api/events/        Guest analytics endpoint
  uploads/           Serves local photos when Supabase isn't set
  icon.svg           The logo, also the browser tab icon
components/          UI by app (guest, owner, admin), plus shared ui/ and patterns/
lib/
  data/              Reads and Server Actions for each app, sessions, analytics, demo fixtures
  translate/         Gemini translation and translation memory
  i18n/              Guest dictionaries and the language list; owner/ for the owner panel (ko, en)
  storage/           Photo storage (Supabase or local disk)
  auth.ts            Better Auth (owner and admin)
  rate-limit.ts      Sign-in and form rate limits
  paths.ts           Every URL in the product
prisma/              Schema, migrations, demo seed
scripts/             translate, photos, admin:password
proxy.ts             Sign-in redirects and the guest language step
```

## Testing

```bash
npm test        # run the unit tests once
npm run test:watch  # re-run on save
```

Unit tests (Vitest), 70 tests in 10 files, cover:

- Formatting: won prices, name initials, relative times, and the open/closed status from opening hours and break time
- The guest cart: quantities, the total, dropping sold-out dishes, and restoring it from storage
- The area label taken from an address
- The restaurant-name limit (40 characters)
- Translation: source fingerprints, source-language detection and which languages an item still needs, the Gemini prompt and reply checks, batching, retries and partial replies, the one-run-per-restaurant guard, and the send caps
- The translation rate limits (per owner, per restaurant, romanizing per IP)

CI runs them on every pull request (see below).

## CI/CD

**CI (GitHub Actions).** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every pull request and every push to `main`:

1. Install (`npm ci`, which also runs `prisma generate`)
2. Lint (`npm run lint`)
3. Unit tests (`npm test`)
4. Typecheck (`npx next typegen`, then `npx tsc --noEmit`)
5. Production build (`npm run build`)

It uses dummy values only: a made-up `DATABASE_URL` and `BETTER_AUTH_SECRET`, and no Gemini or Supabase keys. The build reads the restaurant list for `/qr`, so the job starts an empty Postgres container just for the run and creates the tables in it (`prisma migrate deploy`) before building. Nothing in CI connects to the real database.

**Preview deployments.** Vercel builds every pull request and every pushed branch as a preview deployment with its own URL.

**Production.** Merging to `main` deploys to Vercel.

**Database.** On every Vercel deploy, the `vercel-build` script in [`package.json`](package.json) runs `prisma generate`, `prisma migrate deploy` and `prisma db seed`, then builds. In plain words:

- New migrations in `prisma/migrations/` are applied to the database automatically on each deploy; ones already applied are skipped.
- The seed only fills an empty database. If any user account exists it stops without changing anything, so it never touches existing data. Reloading the demo data on purpose is a separate, manual command (`npm run db:reset-demo`).

`main` is protected: changes go through a pull request, and the check Lint, test, typecheck and build must pass before merging. Force pushes and branch deletion are blocked.

## License

© 2026 Azizbek Aslanov. All rights reserved.
The source is public for portfolio review only.
