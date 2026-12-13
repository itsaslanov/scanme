# Oaziz Menu: design specs

Source: Figma file "QR Menu - Customer App" (4 pages). Every screen from Figma is written here as a build spec.

| File | Figma page | What it covers |
|---|---|---|
| `foundations.md` | Foundations | Colour tokens, typography, spacing, radius, shadows, components, patterns, icons |
| `mobile.md` | Customer App | Guest app, 9 mobile screens (390 × 844) |
| `owner-panel.md` | Owner panel | Restaurant owner web app, 7 desktop screens (1440 × 900), Korean UI |
| `super-admin.md` | Super admin | Admin console, 5 desktop screens (1440 × 900), English UI |

Reference images live in `screens/` (one PNG per screen). Always open the PNG next to the spec when you build a screen.

## Rules for building (read first)

1. **Copy is exact.** Every string in quotes is the exact text from Figma. Do not reword, translate or "fix" it unless a note says so.
2. **Colours come from tokens only** (`foundations.md` → Colors). Never hard-code a hex in a component.
3. **One font family:** Plus Jakarta Sans. Korean text uses Noto Sans KR, Chinese/Japanese Noto Sans SC, Cyrillic Inter (font fallback stack, see foundations).
4. **Sizes are in px at 1x.** Token values (colours, type styles, radius, spacing, shadows) are exact. Layout sizes were measured from the design and are accurate to about ±2 px; round to the 4 px grid.
5. **Build the foundations first**, then shared components, then screens.

## Apps and domains

| App | Domain | Users | Language |
|---|---|---|---|
| Guest menu | `menu.oaziz.kr/[slug]` | Restaurant guests (no login) | Guest picks any language; AI-translated |
| Owner panel | `app.oaziz.kr` | Restaurant owners | Korean UI |
| Super admin | `admin.oaziz.kr` | Oaziz team | English UI |

Session cookies are scoped to the exact host (not `.oaziz.kr`).

## Product rules the designs assume

- Free for every restaurant. No plans, no upgrade screens.
- One QR code per restaurant (not per table).
- The owner writes the menu once, in the restaurant's **menu language** (`Restaurant.menuLanguage`, e.g. Korean). Guests see an AI translation (Azure Translator, translated once on save and cached in `DishTranslation`). The owner panel never shows translations.
- The staff view shows the order in the restaurant's menu language.
- No "call a server" button.
- Chef's pick = owner-marked signature dish (`Dish.isSignature`). A data-based "Popular" badge comes later from `MenuEvent` logs.

## Planned data model (Prisma)

- `Restaurant`: name, slug, menuLanguage, status (`active` | `suspended`), cuisine, phone, address, area label, logo, cover, opening hours
- `User`: role (`owner` | `admin`)
- `Category`: name, sort order, restaurantId
- `Dish`: name, price, description, photo, categoryId, isSignature, isAvailable (sold out), spiceLevel (0–3), dietTags[], allergens[], sortOrder, popularScore (later)
- `DishTranslation`: dishId, language, name, description
- `MenuEvent`: view / add / shown (for the future Popular badge and admin stats)

## Build order

1. `foundations.md`: tokens → Tailwind theme / CSS variables, fonts, icons, base components
2. `mobile.md`: guest menu with fake data
3. `owner-panel.md`: auth, then menu editor, QR, restaurant info, settings
4. `super-admin.md`
