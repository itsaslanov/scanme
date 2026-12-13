# Oaziz Menu

A free QR menu for restaurants. The owner writes the menu once in their own language, and guests read it in theirs.

Design specs live in `docs/design/` (kept locally, not in the repo). Read them before you build a screen.

## Three apps, one deployment

| Path | App | Routes in |
|---|---|---|
| `/menu/<slug>` | Guest menu (mobile, no login): what the QR code opens | `app/menu/` |
| `/owner` | Owner panel (Korean) | `app/owner/` |
| `/admin` | Super admin (English) | `app/admin/` |

`/` redirects to `/owner`. Every path is built in [`lib/paths.ts`](lib/paths.ts). [`proxy.ts`](proxy.ts) only handles the guest language step (it sends `/menu/<slug>` straight to the menu once a language is saved). Each app has its own root layout.

## Run it

```bash
npm install
npm run dev
```

- http://localhost:3000/menu/hanok-kitchen: guest menu
- http://localhost:3000/owner: owner panel
- http://localhost:3000/admin: super admin

### Environment

| Variable | Purpose | Default |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public origin, used in the QR code link | Vercel production domain, else `http://localhost:3000` |

## Code layout

- `lib/domain/types.ts`: domain types. They mirror the planned Prisma model.
- `lib/data/`: the only way the UI gets data, through ready-to-render reads for each audience:
  - Guest reads: `guest.ts`
  - Owner reads: `owner.ts`
  - Admin reads: `admin.ts`
  - Mutations: `*-actions.ts`

  Data currently comes from in-memory fixtures in `store.ts`, which resets when the server restarts. Prisma replaces `store.ts`, and the function signatures stay the same.
- `lib/i18n/`: guest UI dictionaries, a typed English source plus fallback, and the language list. The guest's language is stored in a host-only cookie.
- `lib/cart/`: the guest cart. It holds dish ids and quantities in `localStorage`, one cart per restaurant.
- `lib/paths.ts`: every URL in the product, plus the absolute URL helper for QR codes.
- `components/dev/`: the dev-only design-system board (`/owner/design-system`).
