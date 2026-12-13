# Super admin

Figma page: **Super admin**. 5 desktop screens, each 1440 × 900. Reference images: `screens/super-admin/`.

- Domain: `admin.oaziz.kr`. Auth: Better Auth with the admin plugin, role `admin`, plus TOTP 2-step (two-factor plugin). Cookies scoped to this host only.
- **UI language is English.** Plus Jakarta Sans everywhere; Korean sub-names use Noto Sans KR via fallback.
- Same tokens as the other apps, but the sidebar and auth background use `ink` (`#1C1C1A`) instead of `forest`.
- Lines marked *"Not in Figma"* are states the design does not show.

Sample admin: "Azizbek Aslanov", "azizbek@oaziz.kr", role "Super admin".

| ID | Screen | Route | Image |
|---|---|---|---|
| A | Admin login | `/login` | `a-admin-login.png` |
| B | 2-step code | `/login/verify` | `b-2-step-code.png` |
| C | Overview | `/` | `c-overview.png` |
| D | Restaurants | `/restaurants` (`?id=` opens the side panel) | `d-restaurants.png` |
| E | Settings | `/settings` | `e-settings.png` |

---

## App shell (C to E)

Row layout, full height:
- **Admin Sidebar**, width 248, background `ink`.
- **Content**, flex 1, background `background`, padding 28 top, 32 sides.

Page header: title Display (32 / 800, -2.5%) at ~30 `ink`; subtitle 14 / 500 `muted`, 6 px under; actions on the right. 24 px to the body.

Cards: `surface`, radius 20, border 1px `line`, padding 20 24. Card title 17 / 700 `ink`, subtitle 13 / 500 `muted`.

### Admin Sidebar (component "Admin Sidebar")

248 × 900, background `ink`, padding 16, column.

1. **Logo block** (padding 8 4, row gap 12):
   - 36 × 36 rounded square, radius 10, `terracotta`, `Utensils` 18 white.
   - "Oaziz Menu" 17 / 800 white; under it 6 px dot `terracotta` + "ADMIN CONSOLE" 10 / 700, 10% tracking, `cream`.
2. Divider 1px `white / 8%`, 16 px margin.
3. **Nav**, gap 4. Item height 40, radius 10, padding X 12, gap 12, icon 18, label 15 / 500 `white / 80%`. Active: background `white / 10%`, label white 600.

| Icon | Label | Route | Badge |
|---|---|---|---|
| `LayoutGrid` | "Overview" | `/` | |
| `House` | "Restaurants" | `/restaurants` | "3 new" (pill, `terracotta`, 11 / 700 white, height 20, padding X 7) |
| `SlidersHorizontal` | "Settings" | `/settings` | |

"3 new" = restaurants created since the admin last opened the Restaurants page.

4. **Footer** (bottom, row gap 10, padding 8):
   - Avatar 32 circle `terracotta`, "A" 14 / 700 white.
   - "Azizbek" 14 / 700 white; `ShieldCheck` 11 + "Super admin" 12 / 500 `white / 55%`.
   - `LogOut` 18 `white / 70%` on the right.

---

## Auth layout (A, B)

Full screen, background `ink`. Decorative circles: top-left ~520 px circle `#2B201C` (warm brown, partly off-screen), bottom-right ~520 px circle `#262624` (partly off-screen).

Centered column:
- **Logo block** (same as sidebar logo, but 44 × 44 tile radius 12, "Oaziz Menu" 20 / 800 white, "● ADMIN CONSOLE" 11 / 700 `cream`), 28 px above the card.
- **Card**: width 420, `surface`, radius 24, padding 34, floating shadow.
- **Footer line** under the card, 32 px gap, 13 / 500 `white / 45%`, centered.

---

## A · Admin login

Image: `screens/super-admin/a-admin-login.png`

Card:
1. Title "Admin sign in", Heading 1 (26 / 800) `ink`. Subtitle "For the Oaziz Menu team only." 14 / 500 `muted`, 6 px under.
2. Label "Email" (13 / 600 `ink`), 24 px under. Input (focused in the mock), `Mail` icon, value "azizbek@oaziz.kr".
3. Label "Password", 20 px under. Input, `Lock` icon, masked "••••••••••••", trailing `Eye` toggle.
4. Primary Large button, full width, 20 px under: "Continue" + `ArrowRight`.
5. Info box, 16 px under: `success-soft`, radius 12, height 40, padding X 14, `ShieldCheck` 16 `success` + "Next step: 6-digit code from your authenticator app" 13 / 500 `success`.

Footer line: "All admin actions are logged.  ·  Not an admin? Go to owner sign in" ("Go to owner sign in" links to `app.oaziz.kr/login`).

Only users with role `admin` can pass. *(Not in Figma: wrong credentials → `danger` border + caption "Email or password is wrong".)*

---

## B · 2-step code

Image: `screens/super-admin/b-2-step-code.png`

Card (content centered):
1. Icon tile 52 × 52, radius 14, `success-soft`, `ShieldCheck` 24 `success`.
2. Title "Enter your code", Heading 1 (26 / 800) `ink`, 16 px under.
3. Subtitle "Open your authenticator app and type the 6-digit code." 14 / 500 `muted`, 6 px under.
4. **Code input**, 24 px under: 6 boxes, each 48 × 56, radius 12, `surface`, border 1px `line`, digit 22 / 700 `ink`, centered. Gap 8, with a dash "–" (`muted`) between box 3 and box 4.
   - Mock state: "4", "8", "2", then box 4 focused (1.5px `terracotta` border, caret), boxes 5–6 empty.
   - Auto-advance on type, backspace goes back, paste fills all 6. Submit when 6 digits are entered.
5. Primary Large button, full width, 20 px under: "Verify and sign in" + `ArrowRight`.
6. Checkbox row, centered, 16 px under: 18 × 18 checkbox (unchecked, border `line`) + "Trust this device for 30 days" 13 / 500 `ink`.

Footer line: "Lost your phone? Use a backup code  ·  Back to sign in" (two links).

---

## C · Overview

Image: `screens/super-admin/c-overview.png`

**Header:** Title "Good afternoon, Azizbek" (greeting by time of day: morning / afternoon / evening). Subtitle "Here's how Oaziz Menu is doing across all restaurants."
- Right: segmented range control: container `surface`, border `line`, radius 12, padding 4, height 44. Options "7 days", "30 days" (selected: `ink` background, white 14 / 700, radius 10), "All time" (14 / 500 `ink`). Changes every number on the page.

### Stat cards

Row of 4 equal cards, gap 16, height ~132. Card: radius 20, padding 20, column gap 10.
- Top: icon tile 32 × 32 radius 10 (`sand`, icon 16 `ink`) + label 14 / 500 `muted`.
- Value 30 / 800 `ink`.
- Trend line: `TrendingUp` 14 + text 13 / 700 `success`.
- **First card is highlighted:** background `forest`, no border; icon tile `white / 10%` with white icon; label `white / 75%`; value white; trend white.

| Icon | Label | Value | Trend |
|---|---|---|---|
| `House` | "Restaurants" (highlighted) | "128" | "+49 this month" |
| `CookingPot` | "Dishes on menus" | "3,412" | "+412 this month" |
| `ScanLine` | "Menu scans" | "48,210" | "+22% vs last month" |
| `Globe` | "Translations made" | "17,060" | "Into the guest’s language" |

### Row 2 (gap 16): chart card (flex ~1.8) · languages card (flex 1)

**"New restaurants" card:**
- Title "New restaurants"; subtitle "Signups per week · last 12 weeks". Badge on the right: "Free for everyone" (Status badge, success style, with dot).
- Bar chart, height ~180: 12 bars, gap 12, radius 6 top, color `#3D5248` (forest at ~85% lightness, i.e. `forest / 85%`); **last bar (current week) `terracotta`**. X labels "W1" … "W12" 11 / 500 `muted`. No y-axis, no grid.
- Relative bar heights in the mock (W1→W12): 18, 31, 24, 38, 48, 42, 56, 67, 61, 80, 74, 88 (% of max).

**"Guest languages" card:**
- Title "Guest languages"; subtitle "Which language guests read the menu in".
- 5 rows, gap 14: row top = language name 14 / 600 `ink` + percent 14 / 800 `ink` right; bar under it, height 8, radius 999, track `sand`, fill = percent. First row fill `terracotta`, the rest `#3D5248`.

| Language | % |
|---|---|
| "English" | 46% |
| "中文" | 18% |
| "Русский" | 14% |
| "O‘zbekcha" | 12% |
| "한국어" | 10% |

Source: `MenuEvent` language field.

### "Recent signups" card (full width)

- Header row (padding 20 24, bottom border `line`): "Recent signups" 17 / 700 `ink` · link "View all restaurants" + `ArrowRight` 14 / 700 `terracotta` → D.
- Rows (height 56, padding X 24, dividers `line`), columns: avatar + name (flex), dishes (120), time (130), status (100).
  - Avatar 36 × 36 radius 10 `cream`, initials 13 / 800 `ink`.
  - Name 15 / 700 `ink`; under it "{Korean name} · {Area, City}" 12 / 500 `muted`.
  - Dishes "24 dishes" 14 / 500 `muted`. Time 14 / 500 `muted`. Status badge.

| Initials | Name | Sub | Dishes | Time | Status |
|---|---|---|---|---|---|
| HK | "Hanok Kitchen" | "한옥 키친 · Seomyeon, Busan" | "24 dishes" | "2 hours ago" | Active |
| SP | "Samarkand Plov" | "사마르칸트 · Itaewon, Seoul" | "11 dishes" | "Yesterday" | Active |
| MN | "Mapo Noodle Bar" | "마포 국수 · Mapo, Seoul" | "0 dishes" | "2 days ago" | No menu yet |

> Design note: Figma shows the Samarkand Plov avatar as "SB" here and "SP" on the Restaurants page. Initials come from the name, so it is **"SP"**.

"No menu yet" = restaurant with 0 dishes.

---

## D · Restaurants

Image: `screens/super-admin/d-restaurants.png`

**Header:** Title "Restaurants". Subtitle "128 restaurants · everything is free during launch". Right: search input, width 294, height 44, radius 12, `Search` icon, placeholder "Search name, owner email, area..." (searches name, Korean name, owner email, area).

**Filter chips**, 16 px under the header, gap 8. Chip height 34, padding 0 6 0 14, radius 999, `surface`, border `line`, label 14 / 600 `ink` + count pill (height 20, padding X 7, radius 999, `sand`, 11 / 700 `muted`).
- Selected chip: background `ink`, label white, count pill `white / 15%` with white text.

| Chip | Count |
|---|---|
| "All" (selected) | 128 |
| "Active" | 119 |
| "No menu yet" | 6 |
| "Suspended" | 3 |

**Body**, 20 px under: table card (flex 1, ~596) · detail panel (318), gap 16, align start.

### Table card

- Header row: height 40, background `#F7F3EE` (sand, lighter), Label style (11 / 700, 8% tracking, `muted`). Columns: "RESTAURANT" (flex), "OWNER" (~170), "DISHES" (~70), "SCANS 30D" (~84), "STATUS" (~110).
- Rows: height 58, padding X 20, dividers `line`, align center.
  - Restaurant cell: avatar 36 radius 10 `cream` (suspended: `sand`, initials `muted`), initials 13 / 800; name 15 / 700 `ink`; sub "{Korean name} · {Area, City}" 12 / 500 `muted`.
  - Owner email 14 / 500 `muted`. Dishes and scans 15 / 700 `ink`. Status badge.
  - Hover: background `background`. **Selected row:** background `selected`, name `terracotta`.

| Initials | Name | Sub | Owner | Dishes | Scans 30d | Status |
|---|---|---|---|---|---|---|
| HK | "Hanok Kitchen" | "한옥 키친 · Seomyeon, Busan" | "kim@hanokkitchen.kr" | 24 | 2,140 | Active |
| SP | "Samarkand Plov" (selected) | "사마르칸트 · Itaewon, Seoul" | "aziz@samarkand.kr" | 11 | 1,382 | Active |
| MN | "Mapo Noodle Bar" | "마포 국수 · Mapo, Seoul" | "lee.mapo@gmail.com" | 0 | 0 | No menu yet |
| BB | "Busan Bulgogi House" | "부산 불고기 · Haeundae, Busan" | "owner@bbh.kr" | 31 | 3,905 | Active |
| TC | "Tashkent Café" | "타슈켄트 · Dongdaemun, Seoul" | "tashkentcafe@naver.com" | 18 | 967 | Active |
| GJ | "Gwangjang Jeon" | "광장 전 · Jongno, Seoul" | "jeon.gj@daum.net" | 9 | 0 | Suspended |
| SH | "Sinchon Hotpot" | "신촌 훠궈 · Sinchon, Seoul" | "hotpot.sc@gmail.com" | 27 | 2,611 | Active |
| JB | "Jeju Black Pork" | "제주 흑돼지 · Jeju" | "jbp@jeju.kr" | 14 | 1,204 | Active |

- Footer row (height 52, padding X 20, top border `line`): "Showing 1–8 of 128" 13 / 500 `muted` · pagination: buttons 30 × 30 radius 8, border `line`, 13 / 600; current page `ink` background white text. Shown: "1" (current), "2", "3", "…", "16". 8 rows per page.

### Detail panel (selected restaurant)

Card `surface`, radius 20, border `line`, padding 20.
1. Header row: avatar 48 × 48 radius 12 `cream`, "SP" 16 / 800 · name "Samarkand Plov" 20 / 700 `ink` with the status badge "Active" under it · close button 32 circle `sand` `X` 16 (right).
2. Stat tiles, 16 px under, 3 equal, gap 8: `sand`, radius 12, padding 10 12. Value 20 / 800 `ink`, label 12 / 500 `muted`.
   - "11" / "Dishes" · "1,382" / "Scans 30d" · "EN" / "Top language".
3. Info rows, 16 px under, gap 12. Row: icon 16 `muted` + label 13 / 500 `muted` (width 90) + value 14 / 600 `ink`.
   - `User` "Owner" · "Aziz Karimov"
   - `Mail` "Email" · "aziz@samarkand.kr"
   - `Calendar` "Joined" · "11 Dec 2026"
   - `Link` "Menu link" · "menu.oaziz.kr/samarkand-plov" (wraps)
4. Divider `line`, 16 px margin.
5. Secondary Large-ish button (height 44, full width): `ExternalLink` + "Open guest menu" (new tab).
6. Danger button (height 44, full width, `danger-soft`, border `danger / 30%`), 10 px under: `Pause` + "Suspend restaurant". For a suspended restaurant *(not in Figma)*: Secondary button "Unsuspend restaurant".
7. Note, 12 px under: `Info` 14 `muted` + "Suspended menus show “Menu unavailable” when scanned. You can turn it back on anytime." 12 / 500 `muted`.
8. Text button, centered, 12 px under: `Trash2` 14 + "Delete restaurant" 14 / 700 `danger` (confirm dialog first).

Suspend sets `Restaurant.status = suspended` → guests see mobile screen 08.

---

## E · Settings

Image: `screens/super-admin/e-settings.png`

**Header:** Title "Settings". Subtitle "Your admin account, security and platform rules."

**Body:** 2 equal columns, gap 20, cards stacked gap 20.

### Left: "Profile" card

Title "Profile". Rows (gap 16): icon tile 36 radius 10 `sand` + label 12 / 500 `muted` + value 15 / 600 `ink` + action 14 / 700 `terracotta` right.

| Icon | Label | Value | Action |
|---|---|---|---|
| `User` | "Name" | "Azizbek Aslanov" | "Edit" |
| `Mail` | "Email" | "azizbek@oaziz.kr" | "Change" |
| `Lock` | "Password" | "Last changed 12 days ago" | "Change" |

### Left: "Security" card

Title "Security"; subtitle "Protect the admin console".
- Toggle row: "2-step verification" 15 / 600 `ink`, hint "Authenticator app code on every sign in" 12 `muted`, Toggle on.
- Label "Active sessions" 13 / 500 `muted`, 16 px under.
- Session rows (gap 12): icon tile 36 `sand` (`Laptop` / `Smartphone`) + small line 12 `muted` + device 15 / 600 `ink` + right side.

| Icon | Small line | Device | Right |
|---|---|---|---|
| `Laptop` | "Busan · Active now" | "MacBook · Chrome" | badge "This device" (success style, no dot) |
| `Smartphone` | "Busan · 2 hours ago" | "iPhone · Safari" | link "Sign out" 14 / 700 `danger` |

### Right: "Platform" card

Title "Platform"; subtitle "Rules for every restaurant". Toggle rows (gap 18):

| Label | Hint | Default |
|---|---|---|
| "Open sign-ups" | "New owners can create restaurants" | on |
| "Auto-publish new menus" | "Menus go live without your review" | on |
| "AI auto-translation" | "Owners write in their own language — guests read in theirs" | on |

### Right: "Admin team" card

Title "Admin team".
- Row: avatar 36 circle `terracotta` "A" white · "Azizbek Aslanov" 15 / 700 `ink` + "azizbek@oaziz.kr" 12 `muted` · badge "Super admin" (height 22, `cream`, radius 999, 11 / 700 `ink`).
- Button, 16 px under: full width, height 40, dashed border 1px `line`, radius 12, `Plus` 16 + "Invite admin" 14 / 600 `ink`.

### Right: "Maintenance mode" card

Background `warning-soft`, border 1px `warning / 25%`, radius 20, padding 16 20, row gap 14.
- Icon tile 36 radius 10 `surface`, `Wrench` 18 `warning`.
- "Maintenance mode" 15 / 700 `ink`; hint "Guests see “Back soon” on every menu" 12 / 500 `muted`.
- Toggle (off) on the right. On → every guest route shows mobile screen 09.

---

## Copy notes

- "Owners write in their own language — guests read in theirs" has an em dash in Figma. Keep it, or swap for a comma.
- Quotes are typographic (“ ” ’) as in Figma.
