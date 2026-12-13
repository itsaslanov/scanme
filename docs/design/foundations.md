# Foundations

Figma page: **Foundations** → frame "Design system".
Board title: "Design system". Subtitle: "Colors, type, spacing and components used across the Customer app, Owner panel and Super admin."

Everything in the three apps is built from this file. Set it up first.

---

## 1. Colors

Figma: variable collection **"Oaziz / Colors"**, 1 mode ("Light"), 16 variables. Board note: "Saved as variables in "Oaziz / Colors". Use these, never raw hex."

### Brand

| Token | Hex | Used for |
|---|---|---|
| `brand/terracotta` | `#C24A27` | Primary actions, prices on cards |
| `brand/forest` | `#1A312A` | Dark surfaces, sidebar, order bar |
| `brand/ink` | `#1C1C1A` | Text, admin sidebar |
| `brand/cream` | `#F3E6C9` | Badges on dark, avatars |

### Neutral

| Token | Hex | Used for |
|---|---|---|
| `neutral/background` | `#FAF8F6` | App background |
| `neutral/surface` | `#FFFFFF` | Cards, inputs |
| `neutral/sand` | `#F3EFEA` | Secondary fills, segmented |
| `neutral/line` | `#EDE8E2` | Borders, dividers |
| `neutral/muted` | `#77716B` | Secondary text |
| `neutral/selected` | `#FBF2E8` | Selected rows |

### Semantic

| Token | Hex | Used for |
|---|---|---|
| `success/base` | `#2F7D4F` | Vegetarian, active, on |
| `success/soft` | `#E8F1EA` | Success backgrounds |
| `warning/base` | `#A0661E` | Pork, no menu yet |
| `warning/soft` | `#FBEFE0` | Allergen box, pork tag |
| `danger/base` | `#D23F2F` | Spicy, delete, suspended |
| `danger/soft` | `#FBE4DD` | Danger backgrounds |

### Code setup

CSS variables (Tailwind v4 `@theme` or `:root`):

```css
@theme {
  --color-terracotta: #C24A27;
  --color-forest: #1A312A;
  --color-ink: #1C1C1A;
  --color-cream: #F3E6C9;

  --color-background: #FAF8F6;
  --color-surface: #FFFFFF;
  --color-sand: #F3EFEA;
  --color-line: #EDE8E2;
  --color-muted: #77716B;
  --color-selected: #FBF2E8;

  --color-success: #2F7D4F;
  --color-success-soft: #E8F1EA;
  --color-warning: #A0661E;
  --color-warning-soft: #FBEFE0;
  --color-danger: #D23F2F;
  --color-danger-soft: #FBE4DD;
}
```

Extra values used on dark surfaces (not tokens, used as opacity of white):
- On `forest` / `ink`: secondary text `white / 60%`, faint text `white / 40–45%`, hover/active fill `white / 8–10%`, borders `white / 12–15%`.
- Decorative circles on dark hero/auth backgrounds: `white / 5%` on forest; warm `#2B201C` and `#262624` on ink.

---

## 2. Typography

Board subtitle: "Plus Jakarta Sans for UI. Noto Sans KR / SC and Inter for other scripts. Saved as text styles."

All line heights are **auto** (normal). Letter spacing in %.

| Style | Font | Size | Letter spacing | Use |
|---|---|---|---|---|
| Display | Plus Jakarta Sans ExtraBold (800) | 32 | -2.5% | Page titles |
| Heading 1 | Plus Jakarta Sans ExtraBold (800) | 26 | -2.5% | Screen titles (mobile) |
| Heading 2 | Plus Jakarta Sans ExtraBold (800) | 22 | -2% | Section / empty states |
| Heading 3 | Plus Jakarta Sans Bold (700) | 17 | -1% | Card titles |
| Body | Plus Jakarta Sans Medium (500) | 15 | 0 | Main text |
| Body small | Plus Jakarta Sans Medium (500) | 14 | 0 | Lists, inputs |
| Caption | Plus Jakarta Sans Medium (500) | 12 | 0 | Hints, meta |
| Label | Plus Jakarta Sans Bold (700) | 11 | 8% | UPPERCASE section labels |
| Price | Plus Jakarta Sans Bold (700) | 16 | 0 | Prices |
| Korean / Heading | Noto Sans KR Bold (700) | 24 | -1% | Owner panel & staff view |
| Korean / Body | Noto Sans KR Medium (500) | 14 | 0 | Korean UI text |
| Chinese · Japanese | Noto Sans SC Medium (500) | 15 | 0 | 中文 · 日本語 |
| Cyrillic | Inter Semi Bold (600) | 15 | 0 | Русский · Монгол |

Specimen text on the board: "Your menu, in every language", "SUGGESTED LANGUAGES", "₩16,000", "김치찌개 · 주문서", "메뉴 이름을 한국어로 입력하세요", "中文菜单 · 日本語", "Русский · Меню ресторана".

### Font stack

Load with `next/font/google`: Plus Jakarta Sans (500, 600, 700, 800), Noto Sans KR (500, 700), Noto Sans SC (500), Inter (600).

```css
--font-sans: "Plus Jakarta Sans", "Noto Sans KR", "Noto Sans SC", "Inter", system-ui, sans-serif;
```

The owner panel is Korean, so its text renders in Noto Sans KR through the fallback. Latin parts (numbers, prices, emails) still render in Plus Jakarta Sans.

Prices: Korean won with the `₩` sign and comma grouping, e.g. `₩16,000`. Use `Intl.NumberFormat('ko-KR')` and prefix `₩`.

---

## 3. Spacing, radius & shadow

Board subtitle: "8-point spacing. Rounded, soft surfaces."

**Spacing scale:** 4, 8, 12, 16, 20, 24, 32 px.

**Radius:**

| Value | Name |
|---|---|
| 8 px | Small |
| 12 px | Input / button |
| 16 px | Card (mobile) |
| 20 px | Card |
| 36 px | Phone frame |
| 999 px | Pill |

**Shadow:**

| Name | Value | CSS |
|---|---|---|
| Card | 0 6 18 · 7% | `0 6px 18px rgba(28, 28, 26, 0.07)` |
| Floating | 0 12 28 · 16% | `0 12px 28px rgba(28, 28, 26, 0.16)` |

Card shadow: white cards on the app background. Floating: order bar, bottom sheets, auth cards on dark backgrounds, sticky bottom bars.

---

## 4. Components

Board title: "Components". Subtitle: "Variant sets — drag from Assets. Colors are bound to the "Oaziz / Colors" variables."

Build each as a React component with the listed props.

### Button

Figma: "Primary · Secondary · Dark · Danger × Large / Medium". All buttons: icon (optional, left) + label, gap 8, centered, Plus Jakarta Sans Bold.

| Prop | Values |
|---|---|
| `variant` | `primary` \| `secondary` \| `dark` \| `danger` |
| `size` | `lg` \| `md` |
| `icon` | optional Lucide icon |

| Size | Height | Padding X | Radius | Font | Icon |
|---|---|---|---|---|---|
| Large | 54 | 22 | 16 | 16 / 700 | 18 |
| Medium | 40 | 16 | 12 | 14 / 700 | 16 |

| Variant | Background | Text / icon | Border |
|---|---|---|---|
| Primary | `terracotta` | white | none |
| Secondary | `surface` | `ink` | 1px `line` |
| Dark | `forest` | white | none |
| Danger | `danger-soft` | `danger` | 1px `danger / 30%` |

Samples on the board: "+ Add dish" (primary, secondary, dark) and "🗑 Delete" (danger, trash icon).
Full-width buttons on screens use Large and stretch to the container.

### Input

Figma: "Default / Focus — icon + value".

- Height 48, radius 12, padding X 14, gap 10, background `surface`, Body small 15/500 `ink`.
- Leading icon 18, colour `muted`.
- **Default:** border 1px `line`. Placeholder colour `muted`. Sample: "owner@restaurant.com".
- **Focus:** border 1.5px `terracotta`. Sample value: "kim@hanokkitchen.kr".
- Optional trailing element (eye icon for passwords, chevron for selects, clear button for search).
- Label above: 13 / 600 `ink`, 8 px gap. Hint below: Caption 12 `muted`, 6 px gap.

### Toggle

Figma: "On / Off".
- Track 36 × 20, radius 999. Knob 16, white, 2 px inset, small shadow.
- On: track `success`. Off: track `#DDD8D2` (line, darker).

### Status badge

Figma: "Restaurant / opening status". Pill, height 22, padding X 8, gap 5, dot 6 px (same colour as text), font 11 / 700.

| Label | Background | Text + dot |
|---|---|---|
| "Active" | `success-soft` | `success` |
| "No menu yet" | `warning-soft` | `warning` |
| "Suspended" | `danger-soft` | `danger` |
| "Open now" | `success-soft` | `success` |

Korean equivalent in the owner panel: "영업 중" (success).

### Diet tag

Figma: "Ingredient & diet labels on dishes". Pill, height 22, padding X 8, gap 5, dot 6, font 12 / 600.

| Label | Background | Text + dot |
|---|---|---|
| "Pork" | `warning-soft` | `warning` |
| "Spicy" | `danger-soft` | `danger` |
| "Vegetarian" | `success-soft` | `success` |
| "Chicken" | `sand` | `muted` |
| "Sold out" | `ink` | white, no dot |

The owner panel uses the same tag colours with Korean labels: 돼지고기 (warning), 매운맛 (danger), 채식 (success), 닭고기 (sand), 품절 (ink).

### Quantity stepper

Figma: "Cart & dish detail". Two sizes.

- **Small (menu cards, order list):** pill container `sand`, height 36, padding 4, radius 999. Minus button 28 circle `surface` with minus icon `ink`. Value 15 / 700 `ink`, 24 px wide. Plus button 28 circle `terracotta` with white plus.
- **Large (dish detail bottom bar):** container `sand`, height 56, padding 6, radius 16. Minus button 44 × 44 radius 12 `surface`. Value 17 / 700. Plus button 44 × 44 radius 12 `terracotta` with white plus.
- When quantity is 0 on a menu card, show only the plus button (32 circle, `terracotta`) instead of the stepper.

### Segmented control

Figma: "Spice level picker (owner)".
- Container `sand`, radius 12, padding 4, height 40. Equal-width segments.
- Selected segment: `surface`, radius 10, card shadow, text `ink` 14 / 700.
- Unselected: text `muted` 14 / 500.
- Options: "None", "🔥 Mild", "🔥🔥 Medium", "🔥🔥🔥 Hot". Flames are the Lucide `flame` icon, 12 px, filled `danger`.
- Owner panel labels: 없음 / 순한맛 / 보통 / 매운맛.

---

## 5. Patterns

Board title: "Patterns". Subtitle: "Composed components used across screens. Main components live here; sidebars live on their panel pages."

### Dish row (customer app)

"Photo · name · local name · tags · price · Add / Qty"

- Card `surface`, radius 20, border 1px `line`, card shadow, padding 12, gap 14, row layout. Height hugs content (tags wrap).
- Photo 104 × 104, radius 14, object-cover.
- Right column, gap 6:
  - Name: Heading 3 (17 / 700) `ink`. Example "Samgyeopsal".
  - Local name + short English: 13 / 500 `muted`, joined with " · ". Example "삼겹살 · Grilled pork belly".
  - Tags row (wrap, gap 6): Chef's pick badge (hidden unless `isSignature`) + diet tags.
  - Bottom row: price (18 / 800 `ink`, e.g. "₩16,000") left, Add button or stepper right.
- **Chef's pick badge:** pill height 22, padding X 8, background `danger-soft` at 60%, border 1px `terracotta / 35%`, star icon 11 filled `terracotta`, text "Chef's pick" 12 / 700 `terracotta`.

### Tag (legacy)

"Used inside Dish row; override color per type". Same as Diet tag. Sample "Pork".

### Language card

"Flag · native name · English name"
- Card `surface`, radius 16, border 1px `line`, padding 12/8, column, centered, gap 2. About 104 × 106.
- Flag 48 circle (round flag image, `object-cover`), 8 px margin under.
- Native name 15 / 700 `ink` (e.g. "English"), English name 12 / 500 `muted`.
- Selected state: border 1.5px `terracotta`, background `selected`.

### Order bar

"Floating cart summary on the menu"
- Fixed bottom, 16 px from the sides and bottom. Height 64, radius 20, background `forest`, floating shadow, padding 12/16, gap 12.
- Count square: 40 × 40, radius 12, `cream`, number 17 / 800 `ink`. Example "2".
- Middle (flex 1): "View order" 16 / 700 white; items line 12 / 500 white/70% truncated, e.g. "Samgyeopsal, Kimchi Jjigae".
- Total 18 / 800 white, e.g. "₩25,000", then arrow-right icon 20 white.
- Hidden when the cart is empty. Tap opens "Your order".

### Sidebar (owner panel)

"Owner navigation · main component on "Owner panel" page". Full spec in `owner-panel.md` → Sidebar.

### Admin Sidebar

"Admin navigation · main component on "Super admin" page". Full spec in `super-admin.md` → Admin Sidebar.

---

## 6. Icons

Board subtitle: "Lucide icons · 2px stroke · 16 / 20 / 24px · color follows text"

Use `lucide-react`, `strokeWidth={2}`, `size` 16 / 20 / 24, `color="currentColor"`.

| Name on board | Lucide component |
|---|---|
| search | `Search` |
| globe | `Globe` |
| chevL | `ChevronLeft` |
| chevD | `ChevronDown` |
| check | `Check` |
| plus | `Plus` |
| minus | `Minus` |
| x | `X` |
| arrowR | `ArrowRight` |
| utensils | `Utensils` (logo mark) |
| leaf | `Leaf` |
| flame | `Flame` |
| info | `Info` |
| note | `MessageSquare` |
| hand | `Hand` |
| camera | `Camera` |
| qr | `QrCode` |
| home | `House` |
| list | `List` |
| sliders | `SlidersHorizontal` |
| eye | `Eye` |
| lock | `Lock` |
| mail | `Mail` |
| download | `Download` |
| printer | `Printer` |
| trash | `Trash2` |
| shield | `ShieldCheck` |
| link | `Link` |
| logout | `LogOut` |

Also used on screens: `Star` (Chef's pick, filled), `Pause` (menu unavailable / suspend), `Wrench` (back soon / maintenance), `RefreshCw` (try again), `Copy`, `Upload`, `Phone`, `MapPin`, `Clock`, `Calendar`, `ExternalLink`, `LayoutGrid` (admin overview), `TrendingUp`, `ScanLine` (scans), `User`, `Laptop`, `Smartphone`, `GripVertical` (drag handle), `CookingPot` (dishes stat), `Languages`.

### Logo mark

`Utensils` icon in white on a `terracotta` circle (owner app, guest app) or a `terracotta` rounded square, radius 10 (admin console). Wordmark: "Oaziz Menu", Plus Jakarta Sans 700, white on dark.

---

## 7. Photo assets

Figma: "Photo assets" (sample food photos used in the mocks). Use any food photos in dev; real ones come from owner uploads.
- `sam`: samgyeopsal (grilled pork belly)
- `kim`: kimchi jjigae
- `bib`: bibimbap
- `dak`: dakgalbi
