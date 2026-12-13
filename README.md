# Oaziz Menu

A free QR menu for restaurants. The owner writes the menu once in their own language, and guests read it in theirs.

Design specs live in `docs/design/` (kept locally, not in the repo). Read them before you build a screen.

## Three apps, one deployment

| Path | App | Routes in |
|---|---|---|
| `/menu/<slug>` | Guest menu (mobile, no login): what the QR code opens | `app/menu/` |
| `/owner` | Owner panel (Korean) | `app/owner/` |
| `/admin` | Super admin (English) | `app/admin/` |

`/` redirects to `/owner`. Every path is built in [`lib/paths.ts`](lib/paths.ts). Each app has its own root layout. [`proxy.ts`](proxy.ts) does two things: it sends signed-out visitors from owner and admin pages to the login page, and it handles the guest language step (it sends `/menu/<slug>` straight to the menu once a language is saved).

## Sign-in

[Better Auth](https://better-auth.com), set up in [`lib/auth.ts`](lib/auth.ts), runs as two instances over the same tables:

- **Owners** (`/owner`): sign up (which creates their restaurant), log in, log out, forgot password, change password.
- **Admins** (`/admin`): log in, then a 6-digit code from an authenticator app when 2-step verification is on (Settings → Security), or a backup code. No sign-up.

Each app has its own session cookie, so an owner sign-in never opens `/admin`. Pages and server actions check the session themselves through [`lib/data/session.ts`](lib/data/session.ts). The proxy's check is only a fast first step.

There is no email service yet. Password reset links are written to the server log (on Vercel: the project's Logs), and changing an email address is disabled.

The demo owner (`kim@hanokkitchen.kr`) and demo admin (`azizbek@oaziz.kr`) get the password in `DEMO_PASSWORD` when the seed fills an empty database. If it is not set, the seed makes a random one and prints it once. The other demo owners have no password and can't sign in.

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

### Environment

| Variable | Purpose | Default |
|---|---|---|
| `DATABASE_URL` | Postgres connection string | none, required |
| `BETTER_AUTH_SECRET` | Signs sessions and encrypts 2-step secrets. Keep it secret; changing it signs everyone out | none, required in production |
| `DEMO_PASSWORD` | Password for the demo owner and admin, set by the seed | random, printed by the seed |
| `NEXT_PUBLIC_SITE_URL` | Public origin, used in QR code and password reset links | Vercel production domain, else `http://localhost:3000` |

## Deploy (Vercel)

1. Import the GitHub repository in Vercel.
2. In the project, go to **Storage**, create a Postgres database and connect it, so that `DATABASE_URL` is set.
3. In **Settings → Environment Variables**, add `BETTER_AUTH_SECRET` (a long random string) and `DEMO_PASSWORD`.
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

  Reads and writes go to Postgres through Prisma; `mappers.ts` turns rows into the domain types. `fixtures/` is the demo data used by the seed (and stand-in analytics).
- `lib/i18n/`: guest UI dictionaries, a typed English source plus fallback, and the language list. The guest's language is stored in a host-only cookie.
- `lib/cart/`: the guest cart. It holds dish ids and quantities in `localStorage`, one cart per restaurant.
- `lib/paths.ts`: every URL in the product, plus the absolute URL helper for QR codes.
- `components/dev/`: the dev-only design-system board (`/owner/design-system`).
