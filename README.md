# Oaziz Menu

A free QR menu for restaurants. The owner writes the menu once in their own language, and guests read it in theirs.

Design specs live in `docs/design/` (kept locally, not in the repo). Read them before you build a screen.

## Three apps, one deployment

| Path | App | Routes in |
|---|---|---|
| `/menu/<slug>` | Guest menu (mobile, no login): the QR code opens `/menu/<slug>`, the menu is `/menu/<slug>/<lang>` | `app/menu/` |
| `/owner` | Owner panel (Korean or English, switch in the sidebar and on the sign-in pages) | `app/owner/` |
| `/admin` | Super admin (English) | `app/admin/` |

`/` redirects to `/owner`. Every path is built in [`lib/paths.ts`](lib/paths.ts). Each app has its own root layout. [`proxy.ts`](proxy.ts) does two things: it sends signed-out visitors from owner and admin pages to the login page, and it handles the guest language step (it sends `/menu/<slug>` straight to `/menu/<slug>/<lang>` when the guest has used a language before, and sends links from before the language was in the URL to their new form).

The guest's language is in the URL, so every guest page depends on its URL alone and is cached per restaurant and language (on a CDN once deployed). A cookie only remembers the last language for the next scan; it is written in the browser and never read by pages.

## Sign-in

[Better Auth](https://better-auth.com), set up in [`lib/auth.ts`](lib/auth.ts), runs as two instances over the same tables:

- **Owners** (`/owner`): sign up (which creates their restaurant), log in, log out, forgot password, change password.
- **Admins** (`/admin`): log in, then a 6-digit code from an authenticator app when 2-step verification is on (Settings → Security), or a backup code. No sign-up.

Each app has its own session cookie, so an owner sign-in never opens `/admin`. Pages and server actions check the session themselves through [`lib/data/session.ts`](lib/data/session.ts). The proxy's check is only a fast first step.

Sign-in and password forms are rate limited in [`lib/rate-limit.ts`](lib/rate-limit.ts). Better Auth's own limiter only runs on its HTTP route, which this app doesn't use. Counters are kept in Postgres (`RateLimit` table), so they hold across server instances:

| What | Limit |
|---|---|
| Wrong password, per account (owner and admin) | 10 per 15 min; a successful sign-in resets it |
| Wrong password, per IP | 30 per 15 min |
| Wrong 2-step code, per IP | 15 per 15 min (Better Auth also locks the account after 10) |
| Sign-ups, per IP | 5 per hour |
| Reset-link requests | 10 per 15 min per IP; 3 per hour per email (extra requests get the usual "sent" answer but no link) |
| Invalid reset links, per IP | 10 per 15 min |
| Wrong current password when signed in (change password, 2-step on/off) | 5 per 15 min per user |

The IP is the first `x-forwarded-for` entry, which Vercel sets. Without a proxy in front anyone can send that header, so there the per-account limits are what hold.

There is no email service yet. Password reset links are written to the server log (on Vercel: the project's Logs), and changing an email address is disabled.

The demo owner (`kim@hanokkitchen.kr`) and demo admin (`azizbek@oaziz.kr`) get the password in `DEMO_PASSWORD` when the seed fills an empty database. If it is not set, the seed makes a random one and prints it once. The other demo owners have no password and can't sign in.

## Translation

Owners write the menu once in their own language. When they save a dish or add a category, the server translates it into the other guest languages in the background (for now English, Korean, Uzbek, Russian and Chinese; the list is in `lib/i18n/languages.ts`) ([`after()`](https://nextjs.org/docs/app/api-reference/functions/after)), and guests see it on their next load. Until then guests see the original text for a new dish, and the previous translation for an edited one (removed instead if it can't be redone, so a renamed dish never keeps its old name). Code: [`lib/translate/`](lib/translate/).

- The service is Gemini (free tier, `GEMINI_API_KEY`). Everything goes through the small `Translator` interface in `lib/translate/translator.ts`, so another service (Google Translate, DeepL, Claude) means one new file there.
- Each dish name comes in the guest's script plus a short explanation ("Samgyeopsal · Grilled pork belly").
- Guests never trigger translation. Switching language only reads stored translations (each `/menu/<slug>/<lang>` page is cached, and rebuilt when the restaurant's cache tag expires: owner edit, new translation).
- Each translation stores a fingerprint of the text it came from, so only new or changed text is translated. The hand-written demo translations are kept.
- **Translation memory** (`TranslationMemory` table, [`lib/translate/memory.ts`](lib/translate/memory.ts)): every translation is also stored by the exact source text, shared across restaurants. The same dish text ("소주 / 360ml") or heading ("음료") is sent to Gemini once, then copied. Bump `MEMORY_VERSION` there after a big prompt or model change to stop reusing old entries.
- A dish is translated about 8 seconds after the owner's last save, so several quick saves while fixing a typo cost one translation.
- Requests are spaced to the free tier's 15 per minute (`GEMINI_RPM` to change), and "busy" or "too many requests" answers are retried after the delay Google asks for.
- The admin's "AI auto-translation" switch turns it off.
- `npm run translate` catches up everything missing (menus made before the key was set, or after a free-tier limit was hit). `npm run translate -- <slug>` does one restaurant.
- New restaurants also get their name and area in Latin letters for foreign guests ("한옥 키친" → "Hanok Kitchen").

## Analytics

Guest pages are cached, so the browser reports what guests do: [`lib/client/track.ts`](lib/client/track.ts) sends each event with `navigator.sendBeacon` to `POST /api/events`, which checks it and stores a `MenuEvent` row ([`lib/data/events.ts`](lib/data/events.ts)). No IP or device is stored.

| Event | When |
|---|---|
| `scan` | A guest opens a menu (once per browser tab and restaurant, so reloads and language switches don't count again) |
| `view` | A guest opens a dish |
| `add` | A guest adds a dish to their order |
| `shown` | A guest shows their order to staff |

- The endpoint only accepts live restaurants, guest languages and dishes of that restaurant, and is rate limited per IP. Visitors signed in as an owner or admin aren't counted.
- [`lib/data/analytics.ts`](lib/data/analytics.ts) turns events into the numbers on the owner QR page (scans this month, in Korean time, and top language) and the admin Overview and Restaurants pages (scans, trends, guest languages, weekly sign-ups). They are cached for a few minutes.
- `scan` drives the scan counts and languages. `add` and `view` drive **popular dishes** for the owner (last 30 days, ranked by adds, views break ties): an "인기 메뉴" card on the QR page with the top 5, and an "인기" badge in the menu editor on the top 3 dishes with at least 5 adds (so a single guest can't make a dish popular; `POPULAR_BADGE` in `analytics.ts`). Guests see the same dishes marked "Popular" in their language (not on sold-out dishes). On guest menus the ranking is cached for an hour, separately from the menu itself, so a busy menu page isn't rebuilt every minute. `shown` is stored for later.
- Events are kept forever for now.

## Photos

Dish photos and the restaurant's cover and logo are uploaded from the owner panel and stored as files, not in the database. Code: [`lib/storage/`](lib/storage/).

- With `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` set, they go to a public Supabase Storage bucket (`menu-images`). Without them, to `./uploads` on this machine (served by `app/uploads/[...path]/route.ts`, not in git).
- The browser shrinks a photo before upload; the server checks it really is a JPEG, PNG or WebP under 1.5 MB, saves it under a new name (`r/<restaurant>/dish-<id>-<random>.jpg`) and deletes the file it replaced. Deleting a dish or restaurant deletes its images.
- Guests get them through `next/image`, which resizes each photo for the screen and lazy-loads it.
- `npm run photos` creates the bucket if needed and moves any images still stored inside the database into storage. Safe to run again.

## Run it

Needs Node 20+. The database is Postgres through Prisma 7.

```bash
npm install                 # also generates the Prisma Client
cp .env.example .env
npm run db:dev              # local Postgres in the background (no Docker needed)
npx prisma dev ls           # copy its DATABASE_URL into .env if the port differs
npx prisma migrate deploy   # create the tables
# set BETTER_AUTH_SECRET and DEMO_PASSWORD in .env (see .env.example)
npm run db:seed             # load the demo data (only into an empty database)
npm run dev
```

- http://localhost:3000/menu/hanok-kitchen: guest menu
- http://localhost:3000/owner: owner panel
- http://localhost:3000/admin: super admin

| Script | What it does |
|---|---|
| `npm run db:migrate` | Create and apply a migration after editing `prisma/schema.prisma` |
| `npm run db:seed` | Load the demo data into an empty database (does nothing otherwise) |
| `npm run db:reset-demo` | Wipe the tables and reload the demo data |
| `npm run db:studio` | Browse the data in Prisma Studio |
| `npm run photos` | Create the Supabase bucket and move images out of the database into storage |
| `npm run translate` | Translate everything that is missing or out of date (needs `GEMINI_API_KEY`) |
| `npm run admin:password -- <email>` | Give a super admin a new random password (saved to a file on your Desktop), sign them out everywhere. `--disable-2fa` if their 2-step phone is lost, `--print` to show it instead of saving a file |

### Environment

| Variable | Purpose | Default |
|---|---|---|
| `DATABASE_URL` | Postgres connection string | none, required |
| `DIRECT_URL` | Connection string for Prisma migrations, when `DATABASE_URL` is a transaction pooler | `DATABASE_URL` |
| `DATABASE_SSL_CA` | Path to the database server's CA certificate (Supabase's), for verified SSL | none: SSL as the URL says |
| `BETTER_AUTH_SECRET` | Signs sessions and encrypts 2-step secrets. Keep it secret; changing it signs everyone out | none, required in production |
| `SUPABASE_URL` | Supabase project URL, for photo storage | none: photos saved to `./uploads` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-only) | none |
| `SUPABASE_BUCKET` | Storage bucket for photos | `menu-images` |
| `GEMINI_API_KEY` | Automatic menu translation (Google AI Studio key, free tier) | none: menus stay in their own language |
| `GEMINI_MODEL` | Gemini model for translation | `gemini-3.5-flash-lite` |
| `DEMO_PASSWORD` | Password for the demo owner and admin, set by the seed | random, printed by the seed |
| `NEXT_PUBLIC_SITE_URL` | Public origin, used in QR code and password reset links | Vercel production domain, else `http://localhost:3000` |

### Supabase database

The database can be Supabase Postgres instead of the local one: set `DATABASE_URL` (and `DATABASE_SSL_CA`) as in `.env.example`, then `npx prisma migrate deploy` and `npm run db:seed`.

Supabase publishes tables in the `public` schema through its Data API. The migration `lock_supabase_data_api` turns on row level security for every table and removes the API roles' access, including for tables made later, so user emails, password hashes and sessions can't be read through it. The app connects as the tables' owner and isn't affected. You can also switch the Data API off in the Supabase dashboard (Settings → Data API), since this app doesn't use it.

## Deploy (Vercel)

1. Import the GitHub repository in Vercel.
2. In the project, go to **Storage**, create a Postgres database and connect it, so that `DATABASE_URL` is set.
3. In **Settings → Environment Variables**, add `BETTER_AUTH_SECRET` (a long random string), `DEMO_PASSWORD` and `GEMINI_API_KEY`.
4. Deploy. The `vercel-build` script runs `prisma migrate deploy`, seeds the demo data into an empty database, then builds.

## Code layout

- `lib/domain/types.ts`: domain types. They mirror the planned Prisma model.
- `prisma/`: schema, migrations and the demo seed. `lib/db.ts` is the Prisma Client.
- `lib/data/`: the only way the UI gets data, through ready-to-render reads for each audience:
  - Guest reads: `guest.ts`
  - Owner reads: `owner.ts`
  - Admin reads: `admin.ts`
  - Mutations: `*-actions.ts`
  - Who is signed in: `session.ts`

  Reads and writes go to Postgres through Prisma; `mappers.ts` turns rows into the domain types. `fixtures/` is the demo data used by the seed. `analytics.ts` counts guest activity (`MenuEvent`) for the owner and admin dashboards.
- `lib/i18n/`: guest UI dictionaries, a typed English source plus fallback, and the language list. The guest's language is in the URL (`/menu/<slug>/<lang>`); `guest-language-cookie.ts` only remembers the last one for the next QR scan.
- `lib/i18n/owner/`: the owner panel's UI text, Korean (`ko.ts`, the source and default) and English (`en.ts`, must have every key). The choice is a cookie (`oaziz_owner_lang`) read on the server; client components use `useOwnerI18n()` from `components/owner/i18n.tsx`, server code `getOwnerT()`, and server action errors follow it too. The super admin stays English.
- `lib/cart/`: the guest cart. It holds dish ids and quantities in `localStorage`, one cart per restaurant.
- `lib/paths.ts`: every URL in the product, plus the absolute URL helper for QR codes.
- `components/dev/`: the dev-only design-system board (`/owner/design-system`).
