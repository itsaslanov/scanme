# UI registry

Visual patterns that every component must match. Read this before you build any UI. Tokens live in `app/globals.css` (source: `docs/design/foundations.md`). Tailwind's default palette is turned off, so only token colours exist.

## Baseline (established 2026-12-13, foundations step)

| Property | Class |
|---|---|
| Page background | `bg-background` |
| Card | `rounded-card border border-line bg-surface shadow-card` |
| Small card / list card | `rounded-card-sm border border-line bg-surface` |
| Floating surface (order bar, sheets, auth cards on dark) | `shadow-floating` |
| Text, primary | `text-ink` |
| Text, secondary / hints / placeholders | `text-muted` |
| Text on dark (forest / ink) | `text-white`; secondary `text-white/60`–`/70`; faint `text-white/40`; fills `bg-white/8`–`/10`; borders `border-white/15` |
| Primary accent | `bg-terracotta text-white` (actions, plus buttons, active underline, links `text-terracotta`) |
| Selected row / card | `bg-selected` + `border-terracotta` (1.5px) |
| Secondary fill | `bg-sand` (stepper track, icon tiles, segmented track, placeholders) |
| Focus (keyboard) | global `:focus-visible` 2px terracotta outline; inputs use `focus-within:border-terracotta` + 0.5px ring |
| Radius | `rounded-small` 8 · `rounded-input` 12 · `rounded-card-sm` 16 · `rounded-card` 20 · `rounded-sheet` 28 · `rounded-pill` |
| Type styles | `text-display` 32/800 · `text-h1` 26/800 · `text-h2` 22/800 · `text-h3` 17/700 · `text-body` 15/500 · `text-body-sm` 14/500 · `text-caption` 12/500 · `text-label` 11/700 +8% (UPPERCASE) · `text-price` 16/700 |
| Icons | `lucide-react`, `strokeWidth` 2 (2.25–2.5 inside small filled buttons), `aria-hidden` |
| Prices | `formatWon()` → "₩16,000", `tabular-nums` |

Measured one-off sizes from the mocks (e.g. `h-[54px]`, `rounded-[14px]`) are fine. Colours are never one-offs: add a token to `globals.css` first.

---

### Button
File: `components/ui/button.tsx` · Last updated: 2026-12-13

| Property | Class |
|---|---|
| Primary | `bg-terracotta text-white hover:brightness-95` |
| Secondary | `border border-line bg-surface text-ink hover:bg-sand` |
| Dark | `bg-forest text-white hover:brightness-110` |
| Danger | `border border-danger/30 bg-danger-soft text-danger` |
| Large | `h-[54px] px-[22px] rounded-card-sm text-base font-bold`, icon 18 |
| Medium | `h-10 px-4 rounded-input text-sm font-bold`, icon 16 |
| Disabled | `disabled:opacity-50` |

**Pattern notes:** icon left with `gap-2`, optional `iconRight` (auth "로그인 →"). Full-width buttons on screens are Large plus `fullWidth`. Pass `href` for links and `external` to open a new tab. Text-only actions (e.g. "메뉴 삭제", "수정") are not Buttons: use `text-sm font-bold text-terracotta` or `text-danger`.

### IconButton
File: `components/ui/icon-button.tsx`

| Property | Class |
|---|---|
| outline (back, 44) | `border border-line bg-surface text-ink hover:bg-sand` |
| surface (sheet close, 40) | `bg-surface shadow-card` |
| sand (panel close 32, clear 28) | `bg-sand text-ink` |
| Radius | `rounded-pill` |

**Pattern notes:** `label` is always required (aria-label + title).

### Logo
File: `components/ui/logo.tsx`. `bg-terracotta text-white` with `Utensils`. A circle in the guest and owner apps, a square (`rounded-[10px]` / `rounded-input` at 44+) in admin. Wordmark: "Oaziz Menu" 700, white on dark.

### Input / Select / Textarea / Field
File: `components/ui/field.tsx`, `components/ui/password-input.tsx`

| Property | Class |
|---|---|
| Shell | `border border-line bg-surface rounded-input px-3.5 gap-2.5`, height 48 (44 for list search) |
| Mobile search / note | `radius="card-sm"` (16) |
| Focus | `focus-within:border-terracotta` + `shadow-[0_0_0_0.5px_var(--color-terracotta)]` |
| Invalid | `border-danger`, error caption `text-caption text-danger` |
| Value | `text-[15px] font-medium text-ink`, placeholder `text-muted` |
| Leading icon | 18, `text-muted` (`iconClassName="text-terracotta"` while searching) |
| Label | `mb-2 text-[13px] font-semibold text-ink`; `labelTone="muted"` → `font-medium text-muted` |
| Hint | `mt-1.5 text-caption text-muted` |

### Checkbox
File: `components/ui/checkbox.tsx`. 18×18, `rounded-[5px] border-line-strong`; checked `bg-forest border-forest` with a white check. Label `text-[13px] font-medium text-ink`.

### Toggle
File: `components/ui/toggle.tsx`. Track `h-5 w-9 rounded-pill`, on `bg-success`, off `bg-line-strong`; knob `size-4 bg-white shadow-knob`. Always `role="switch"` with a `label`.

### StatusBadge / DietTag / ChefsPickBadge / PopularBadge / CountBadge
File: `components/ui/badge.tsx`

| Badge | Class |
|---|---|
| Status | `h-[22px] px-2 text-[11px] font-bold rounded-pill` + 6px dot in the text colour |
| Diet tag md (guest) | `h-[22px] px-2 text-xs font-semibold` + dot |
| Diet tag sm (owner list) | `h-5 text-[11px] font-semibold` |
| Tones | success `bg-success-soft text-success` · warning `bg-warning-soft text-warning` · danger `bg-danger-soft text-danger` · neutral `bg-sand text-muted` · ink `bg-ink text-white` (no dot) · cream `bg-cream text-ink` |
| Chef's pick | `border border-terracotta/35 bg-danger-soft/60 text-terracotta text-xs font-bold`, filled Star 11 |
| 인기 (popular, owner) | `h-5 bg-success-soft text-success text-[11px] font-bold`, `TrendingUp` 11; data-based, so success tone (the editor's "인기 배지" note), not Chef's-pick terracotta |
| Count | `h-5 px-[7px] text-[11px] font-bold rounded-pill`: terracotta / sand / inverse `bg-white/15` |

**Pattern notes:** colour per tag is in `TAG_TONE`: pork → warning, spicy → danger, vegetarian → success, chicken/beef/seafood → neutral, sold out → ink. Labels are always passed in, never hard-coded, so the same component serves English and Korean.

### Chip
File: `components/ui/chip.tsx`

| Property | Class |
|---|---|
| Default | `border border-line bg-surface text-ink hover:bg-sand rounded-pill` |
| md (guest filters, browse) | `h-9 px-3.5 text-sm font-semibold` |
| sm (owner pickers) | `h-[30px] px-3 text-[13px] font-medium` |
| Selected forest | `bg-forest border-forest text-white` |
| Selected warning / danger | `bg-warning-soft border-warning/40 text-warning font-bold` + ✓ (danger alike) |
| IngredientChip | `h-9 px-3.5 text-[15px] font-medium`; plain = surface + line, tagged = soft tone + dot, no border |

### QuantityStepper / AddButton
File: `components/ui/stepper.tsx`. Track `bg-sand`; minus `bg-surface text-ink`; plus `bg-terracotta text-white`. sm: `h-9 rounded-pill p-1`, buttons `size-7 rounded-pill`, value 15/700. lg: `h-14 rounded-card-sm p-1.5`, buttons `size-11 rounded-input`, value 17/700. AddButton (qty 0): `size-8 rounded-pill bg-terracotta`.

### SegmentedControl / Flames / SpiceMeter
File: `components/ui/segmented.tsx`. surface tone: track `h-10 bg-sand rounded-input p-1`, selected `bg-surface shadow-card font-bold text-ink rounded-[10px]`, unselected `font-medium text-muted`. ink tone (admin range): track `h-11 border border-line bg-surface`, selected `bg-ink text-white font-bold`. Flames are filled `text-danger`; empty meter flames are `text-line-strong` outlines.

### DishRow
File: `components/patterns/dish-row.tsx`

| Property | Class |
|---|---|
| Card | `rounded-card border border-line bg-surface p-3 shadow-card gap-3.5` |
| Photo | 104, `rounded-[14px]`, `object-cover`; no photo → `bg-sand` + Utensils `text-line-strong` |
| Name | `text-h3 text-ink` |
| Subtitle | `text-[13px] font-medium text-muted`, joined with " · " |
| Tags | `flex-wrap gap-1.5` |
| Price | `text-lg font-extrabold text-ink tabular-nums` |
| Sold out | whole card `opacity-50` |

**Pattern notes:** the whole card is an invisible button (`onOpen`); the action sits above it (`relative`). Use `DishPhoto` anywhere a dish thumbnail appears (order list 60/r12, owner list 48/r10).

### LanguageCard
File: `components/patterns/language-card.tsx`. With `href` it is a `Link` (not prefetched, so the first screen doesn't download every language's menu); without, a plain button. `min-h-[106px] rounded-card-sm px-2 py-2`; default `border border-line bg-surface hover:bg-sand`; selected `border-[1.5px] border-terracotta bg-selected`. Flag 48 round from `public/flags/`, then native name 15/700 ink and English 12/500 muted. "More" card: `border-[1.5px] border-dashed border-terracotta/50 bg-sand`. Languages with no flag use `LanguageCodeBadge` (`bg-sand`, 11/700 uppercase).

### OrderBar
File: `components/patterns/order-bar.tsx`. Fixed to the 430 px column, 16 px from the bottom, `pb` respects the safe area. Bar `h-16 rounded-card bg-forest px-4 shadow-floating text-white`; count `size-10 rounded-input bg-cream text-[17px] font-extrabold text-ink`; title 16/700; items `text-xs text-white/70 truncate`; total `text-lg font-extrabold`.

---

## Guest screens (added 2026-12-13)

### Screen frame
Files: `components/guest/*-screen.tsx`
- Page: `min-h-dvh`, side padding `px-5`, top `pt-[calc(env(safe-area-inset-top)+16px)]` (the mocks' 44 px status bar is device chrome, so it's not built). Set `lang={lang}` on the root.
- Header with back: `IconButton` outline 44 + `text-h1` title + `text-sm text-muted` subtitle, `gap-3.5`.
- Sticky bottom bar: `sticky bottom-0 border-t border-line bg-surface px-5 pt-4 pb-[calc(env(safe-area-inset-bottom)+12px)]`, Large primary button full width.
- Info pill: `rounded-[14px] bg-sand px-3.5 py-3 text-[13px] text-muted` + Info 18. Warning box (allergens, staff note): `bg-warning-soft text-warning`.
- Summary card: `rounded-card-sm border border-line bg-surface p-4`, divider `<hr className="my-3 border-line">`.

### EmptyState
File: `components/guest/empty-state.tsx`. 88 px circle (default `bg-sand text-muted`; 08 `bg-warning-soft text-warning`; 09 `bg-cream text-forest`), icon 36 stroke 1.75, `text-h2` title `mt-5`, `text-body text-muted` body `mt-2.5 max-w-[300px]`.

### Sticky category tabs
File: `components/guest/menu-screen.tsx`. `sticky top-0 z-20 bg-background`, row `gap-6 border-b border-line px-5 scrollbar-none`. Tab `text-base`: active `font-bold text-ink` + 2px `bg-terracotta` underline at `-bottom-px`; inactive `font-semibold text-muted`. Sections use `scroll-mt-16`.

### Bottom sheet
File: `components/guest/dish-sheet.tsx`. Overlay `bg-ink/45`; sheet `top-[72px] rounded-t-sheet bg-background shadow-floating`, scrolls inside, sticky action bar. Motion: `animate-[sheet-up_…]`, `animate-[fade-in_…]` (keyframes in globals.css; reduced motion respected). Drag handle `h-1 w-9 bg-white/80`.

Language sheet (`components/guest/language-sheet.tsx`): same overlay and motion, but anchored to the bottom (`bottom-0 max-h-[calc(100dvh-72px)]`) since the list is short; header `text-h2` + close `IconButton` 40 surface; rows are the 02 Language list rows (`h-[62px]`, current `bg-selected` + terracotta check).

### Dark screen (staff view)
`bg-forest`; card `rounded-[24px] bg-surface p-6`; quantity squares `size-11 rounded-input bg-forest text-white`; ghost button on dark `border-white/15 bg-white/8 hover:bg-white/12`.

### Route loading shells
File: `components/guest/skeletons.tsx`. Every guest page reads params and cookies inside `<Suspense fallback={<ScreenSkeleton …/>}>` (Next 16 instant navigation). The skeleton blocks are `bg-sand animate-pulse` in the screen's real shapes.

---

## Owner panel (added 2026-12-13)

### Shell
Files: `app/owner/(panel)/layout.tsx`, `components/owner/sidebar.tsx`. `OwnerSidebar` is 248 px, `bg-forest`, sticky full height. Nav items are `h-10 rounded-[10px] px-3 gap-3 text-[15px]`: active `bg-white/10 font-bold text-white`, idle `font-medium text-white/85 hover:bg-white/5`. Content `px-8 pt-7 pb-10`, min width 1100.

### PageHeader / Card
File: `components/owner/page-header.tsx`. Title `text-[28px] font-bold`, subtitle `mt-1.5 text-sm text-muted`, actions are Medium buttons `gap-2.5`, `mb-6`. Card `rounded-card border border-line bg-surface p-6`, title `text-lg font-bold`, subtitle `text-[13px] text-muted`.

### Two-column pages
Main card `min-w-0 flex-1` + side card `w-[380px]` (QR table card `w-[318px]`), `gap-5`, `items-start`.

### Rows
- Account row: icon tile `size-9 rounded-[10px] bg-sand` + label `text-xs text-muted` + value `text-[15px] font-semibold` + text action `text-[13px] font-bold text-terracotta`.
- Toggle row: label `text-[15px] font-semibold` + hint `text-xs text-muted`, Toggle on the right, rows `space-y-[18px]`.
- Time pill: `h-[30px] rounded-small bg-sand px-2.5 text-[13px] font-semibold` + Clock 13.

### Inline feedback
- Info boxes: `rounded-input bg-success-soft px-3.5 py-3 text-[13px] text-success` + Info 16.
- Errors: `bg-danger-soft text-danger` strip, plus `toast(msg, "error")`.
- Success: `toast("저장했어요")` (`components/ui/toast.tsx`, `<Toaster />` in the owner root layout).

### Danger zone
`rounded-card border border-danger/30 bg-danger-soft/60 p-6`; button `h-[38px] rounded-[10px] border border-danger bg-surface text-danger`. Destructive actions always go through `ConfirmDialog` (`components/ui/dialog.tsx`, native `<dialog>`).

### Menu editor list row
`components/owner/menu-editor/dish-list.tsx`. `min-h-[74px] px-3.5 py-3`, thumb `DishPhoto` 48/r10, name `text-[15px] font-bold` + Star 13. Selected: `rounded-[14px] border-[1.5px] border-terracotta bg-selected`. Sold out: content `opacity-50` + 품절 tag. Small diet tags (`size="sm"`).

### Auth screens
`app/owner/(auth)/layout.tsx`: brand panel 640 `bg-forest` with decorative circles (`bg-white/5`, `bg-decor-brown/60`), form column `max-w-[400px]`. Field gap 20 (sign-up 16). Large primary submit with `iconRight={ArrowRight}`.

---

## Super admin (added 2026-12-13)

Same tokens and components as the owner panel. Differences:

- **Sidebar:** `components/admin/sidebar.tsx`. `bg-ink` (not forest). Logo block `AdminLogo` (square mark + "● ADMIN CONSOLE" `text-[10px] tracking-[0.1em] text-cream`), divider `border-white/8`. Active item `bg-white/10 font-semibold`. Count pill "3 new" = `CountBadge`.
- **Page header:** `PageHeader variant="admin"` → `text-[30px] font-extrabold tracking-[-0.025em]`.
- **Auth:** `bg-ink` page, decorative circles `bg-decor-warm` / `bg-decor-ink`, card `rounded-[24px] bg-surface p-[34px] shadow-floating`, footer `text-[13px] text-white/45`.
- **Code input:** six `h-14 w-12 rounded-input border` boxes, `text-[22px] font-bold`, focus `border-[1.5px] border-terracotta`, "–" between 3 and 4.
- **Stat card:** `rounded-card p-5 gap-2.5`, icon tile `size-8 rounded-[10px] bg-sand`, value `text-[30px] font-extrabold`, trend `text-[13px] font-bold text-success` + TrendingUp. Highlighted card: `bg-forest`, tile `bg-white/10`, label `text-white/75`.
- **Charts:** bars `bg-forest-soft`, current/top item `bg-terracotta`, radius `rounded-t-[6px]`, no axis or grid. Progress bars `h-2 rounded-pill bg-sand` track.
- **Table:** header `h-10 bg-sand-light text-label text-muted`, rows `h-[58px]` with `divide-line`, hover `bg-background`, selected `bg-selected` + name `text-terracotta`. Pagination buttons `size-[30px] rounded-small border-line`, current `bg-ink text-white`.
- **Filter chips (admin):** `h-[34px] rounded-pill` + count pill; selected `bg-ink text-white`, count `bg-white/15`.
- **Avatars:** restaurant initials `size-9 rounded-[10px] bg-cream text-[13px] font-extrabold` (suspended: `bg-sand text-muted`); people `rounded-pill bg-terracotta text-white`.
- **State in URL:** list pages keep filters, search, page and the selected item in `searchParams` and change them with `Link` / `router.replace` (client navigation, Back button works).

---

## Sign-in additions (added 2026-12-13)

- **Reset password (A4):** `components/owner/auth/reset-form.tsx`. Same parts as A3: back link `text-[13px] text-muted` + ChevronLeft 14, `AuthTitle`, `Field` + `PasswordInput` with hint, `FormError`, large primary submit with ArrowRight. Success: `role=status` box `rounded-input bg-success-soft px-3.5 py-3 text-[13px] text-success` + CircleCheck 16, then a large primary link button.
- **Auth forms submit with `onSubmit`** (`useAuthForm`), never `<form action>`: React resets a form after its action, which would clear the email after a wrong password.
- **Password dialog:** `components/owner/settings/password-dialog.tsx`, shared by owner (KO copy) and admin (EN copy). `Dialog` + two `Field`/`PasswordInput` with `space-y-4`; the error replaces the hint under the new-password field.
- **2-step dialog (admin):** `components/admin/settings/two-factor-dialog.tsx`. QR in `rounded-card-sm border border-line bg-white p-2.5` at 132px; setup key `font-mono text-xs break-all select-all`; backup codes `grid grid-cols-2 rounded-input bg-sand px-3.5 py-2.5 font-mono text-[13px]`. Turn-off uses the `danger` button variant.
- **Log out:** sidebar icon button (`LogOut` 18, `text-white/70 hover:text-white`), `disabled:opacity-50` while signing out.
