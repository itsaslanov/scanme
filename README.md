# Oaziz Menu

A free QR menu for restaurants. The owner writes the menu once in their own language, and guests read it in theirs.

Design specs live in `docs/design/` (kept locally, not in the repo). Read them before you build a screen.

## Three apps, one deployment

| Host | App | Routes in |
|---|---|---|
| `menu.<root>` | Guest menu (mobile, no login) | `app/menu/` |
| `app.<root>` | Owner panel (Korean) | `app/owner/` |
| `admin.<root>` | Super admin (English) | `app/admin/` |

[`proxy.ts`](proxy.ts) reads the host and rewrites each request into that app's folder, so a path can only reach its own app. The bare root domain redirects to the owner panel. Each app has its own root layout.

## Run it

```bash
npm install
npm run dev
```

Open these addresses. Browsers send `*.localhost` to your own machine, so there's no hosts-file setup:

- http://menu.localhost:3000/hanok-kitchen: guest menu
- http://app.localhost:3000: owner panel
- http://admin.localhost:3000: super admin

Set `NEXT_PUBLIC_ROOT_DOMAIN` to change the root domain. The default is `localhost:3000`; production uses `oaziz.kr`.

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
- `lib/hosts.ts`: maps hosts to apps and builds cross-app URLs.
- `components/dev/`: temporary placeholder scaffolding. Delete it once the real screens exist.
