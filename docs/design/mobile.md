# Mobile: guest app

Figma page: **Customer App**. 9 screens, each 390 × 844 (iPhone 14). Reference images: `screens/mobile/`.

- Domain: `menu.oaziz.kr/[slug]` (one QR per restaurant opens this).
- No login. Cart and chosen language live in `localStorage` per restaurant slug.
- Mobile-first. On wider screens, center the app in a 430 px column on `background`.
- The status bar ("9:41", signal, battery) and the iOS home indicator in the mocks are device chrome. **Do not build them.**
- Use tokens and components from `foundations.md`.

Sample restaurant used in every mock: **Hanok Kitchen** (한옥 키친), area "Seomyeon, Busan", open until 22:00, menu language Korean.

| # | Screen | Route | Image |
|---|---|---|---|
| 01 | Language | `/[slug]` (first visit) | `01-language.png` |
| 02 | Language search | `/[slug]/language` | `02-language-search.png` |
| 03 | Menu | `/[slug]/menu` | `03-menu.png` |
| 04 | Dish detail | sheet over menu, `?dish=[id]` | `04-dish-detail.png` |
| 05 | Your order | `/[slug]/order` | `05-your-order.png` |
| 06 | Staff view | `/[slug]/order/staff` | `06-staff-view.png` |
| 07 | No results | menu with search active | `07-no-results.png` |
| 08 | Menu unavailable | any route when restaurant is suspended | `08-menu-unavailable.png` |
| 09 | Back soon | any route in maintenance mode | `09-back-soon.png` |

## Flow

1. Guest scans the QR → **01 Language** (skipped if a language is already saved).
2. Picks a language card → **03 Menu**. "More" → **02 Language search** → pick → **03 Menu**.
3. Taps a dish → **04 Dish detail** (bottom sheet) → "Add to order".
4. Order bar → **05 Your order** → "Show order to staff" → **06 Staff view** (guest shows phone to the server).
5. "Back to my order" → **05**.
- Search with no matches → **07**.
- Restaurant `status = suspended` → **08**. Platform maintenance mode on (admin setting) → **09**.

All guest UI text (labels, buttons) is shown in the chosen language. The mocks show English. Dish names show the translated name first and the original (menu-language) name under it.

---

## 01 · Language

Image: `screens/mobile/01-language.png`

**Background:** top hero is `forest` (about 320 px tall), with two decorative circles in `white / 5%` (one large, top-right, partly off-screen; one at the left edge near the bottom of the hero).

**Hero (centered column):**
- Logo: 64 circle `terracotta`, `Utensils` icon 28 white. Top ~72 px from the top of the page.
- Restaurant name: "Hanok Kitchen", Heading 1 size 28 / 800, white, 16 px under the logo.
- Area pill: "Seomyeon, Busan", `terracotta` background, white 13 / 600, height 28, padding X 12, radius 999, 12 px under the name.

**Sheet:** `background` (`#FAF8F6`), top corners radius 28, overlaps the hero from y ≈ 300. Padding 20 sides, 24 top.

1. Greeting line: "Welcome · 환영합니다 · Xush kelibsiz", 13 / 600 `ink`.
2. Title: "Choose your language", Display (32 / 800, -2.5%) at ~28 on this width, `ink`, 10 px under.
3. Subtitle: "We'll show the menu, prices and ingredients in your language.", Body 15 `muted`, 8 px under.
4. Language grid, 20 px under: **3 columns × 2 rows, gap 12**, each a **Language card** (foundations → Patterns), about 104 × 106.

| Position | Flag | Native name | English name |
|---|---|---|---|
| 1 | 🇬🇧 | "English" | "English" |
| 2 | 🇰🇷 | "한국어" | "Korean" |
| 3 | 🇺🇿 | "O‘zbekcha" | "Uzbek" |
| 4 | 🇷🇺 | "Русский" | "Russian" |
| 5 | 🇨🇳 | "中文" | "Chinese" |
| 6 | (search) | "More" | "60+ languages" |

- Card 6 "More": background `sand`, border 1.5px **dashed** `terracotta / 50%`, radius 16. Center: 40 circle `surface` with `Search` icon 20 `ink`. Text "More" 15 / 700, "60+ languages" 12 `muted`. Opens **02**.
- Order of the 5 suggested languages: English, Korean, Uzbek, Russian, Chinese (can be made dynamic later from `MenuEvent`).

5. Footer note, 24 px under the grid, centered: `Globe` icon 14 `muted` + "You can switch language anytime", 12 / 500 `muted`.

**Behaviour:** tap a card → save language, go to **03 Menu**.

---

## 02 · Language search

Image: `screens/mobile/02-language-search.png`

Background `background`. Padding 20.

**Header row** (gap 12, top ~56 px):
- Back button: 44 circle, `surface`, border 1px `line`, `ChevronLeft` 20 `ink`. Goes back.
- Search input (flex 1): height 48, radius 16, **focused** state (1.5px `terracotta` border), `Search` icon 20 `ink`, caret, placeholder "Search any language". Autofocus on open.

**Section 1:** label "SUGGESTED" (Label style 11 / 700, 8% tracking, `muted`), 24 px under the header, 10 px gap to the list.

List card: `surface`, radius 16, border 1px `line`. Rows height 62, padding X 16, gap 14, dividers 1px `line`.
- Flag 32 circle. Native name 15 / 600 `ink`. English name 12 / 500 `muted`.
- **Current language row:** background `selected`, sub-text "English · current", `Check` icon 20 `terracotta` at the right.

| Native | Sub |
|---|---|
| "English" | "English · current" (selected) |
| "한국어" | "Korean" |
| "O‘zbekcha" | "Uzbek" |
| "Русский" | "Russian" |
| "中文" | "Chinese" |

**Section 2:** label "ALL LANGUAGES", 24 px under.

Same list style. Instead of a flag: 32 circle `sand` with the 2-letter code, 11 / 700 `ink`.

| Code | Native | English |
|---|---|---|
| JA | "日本語" | "Japanese" |
| VI | "Tiếng Việt" | "Vietnamese" |
| ES | "Español" | "Spanish" |
| FR | "Français" | "French" |
| MN | "Монгол" | "Mongolian" |
| DE | "Deutsch" | "German" |
| … | all Azure Translator languages, sorted A→Z by English name | |

**Behaviour:** typing filters both lists by native and English name. Tap a row → save, go to **03 Menu**.

---

## 03 · Menu

Image: `screens/mobile/03-menu.png`

Background `background`. Padding X 20.

**Header** (top ~56 px, row, space-between):
- Left column:
  - "Hanok Kitchen", Heading 1 (26 / 800, -2.5%) `ink`.
  - Status line, 4 px under: 6 px dot `success` + "Open until 22:00", 13 / 500 `muted`. *(Not in Figma: when closed, use dot `muted` and text "Closed · Opens 11:00".)*
- Right: language pill, height 36, padding X 12, radius 999, `surface`, border 1px `line`: `Globe` 18 + "EN" 14 / 700 + `ChevronDown` 16. Opens **02**.

**Search**, 16 px under: Input (default), height 48, radius 16, `Search` icon 20 `muted`, placeholder "Search dishes or ingredients". Searches translated names, original names and ingredients.

**Filter chips**, 12 px under, horizontal scroll, gap 8, no wrap. Chip: height 36, padding X 14, radius 999, `surface`, border 1px `line`, 14 / 600 `ink`, gap 6.

| Chip | Leading | Selected state |
|---|---|---|
| "All" | none | **selected:** background `forest`, text white, no border |
| "Vegetarian" | `Leaf` icon 16 `success` | same as All when on |
| "No pork" | 6 px dot `warning` | |
| "Not spicy" | 6 px dot `danger` | |

Filters combine (AND). "All" clears the others.

**Category tabs**, 16 px under, horizontal scroll, gap 24, full-width bottom border 1px `line`.
- Tab text 16 / 600 `muted`, padding-bottom 12.
- Active tab: text `ink` 16 / 700, 2px `terracotta` underline (full text width).
- Tabs: "Chef's picks", "BBQ", "Stews", "Rice & Noodles" (then "Drinks"). "Chef's picks" is a virtual category of `isSignature` dishes and is always first when it has dishes.
- Tapping a tab scrolls to its section. Scrolling updates the active tab (scroll-spy). Tabs bar is sticky at the top while scrolling.

**Sections:** each section has a header then a column of **Dish row** cards (gap 12). 28 px between sections.
- Section header: title Heading 2 (22 / 800) `ink` + inline sub 13 / 500 `muted`, baseline aligned, gap 10. Example: "Chef's picks" + "Recommended by the owner". Other sections have no sub.

**Dish row** (foundations → Patterns). Content in the mock:

| Name | Sub line | Tags | Price | Right side |
|---|---|---|---|---|
| "Samgyeopsal" | "삼겹살 · Grilled pork belly" | Chef's pick, Pork | "₩16,000" | stepper, qty 1 |
| "Kimchi Jjigae" | "김치찌개 · Kimchi stew" | Chef's pick, Pork, Spicy | "₩9,000" | stepper, qty 1 |
| "Bibimbap" | "비빔밥 · Mixed rice bowl" | (under the order bar) | | |

Section after Chef's picks in the mock: "Rice & Noodles".

- Right side shows the **plus button** when qty is 0, the **small stepper** when qty ≥ 1.
- Sold-out dishes *(no guest mock in Figma; follows the owner setting "품절 메뉴 · 숨기지 않고 흐리게 표시")*: card at 50% opacity, "Sold out" tag, no add button. If the setting is off, hide them.
- Tap the card (not the button) → **04 Dish detail**.
- Owner settings can hide photos, tags, spice and allergens (see owner-panel → Settings).

**Order bar** (foundations → Patterns), floating at the bottom: count "2", "View order", "Samgyeopsal, Kimchi Jjigae", "₩25,000", arrow. Add 96 px bottom padding to the list so the last card can scroll above it.

---

## 04 · Dish detail

Image: `screens/mobile/04-dish-detail.png`

A **bottom sheet over the menu**. The menu behind is dimmed with an `ink / 45%` overlay. Sheet: `background`, top radius 28, starts ~72 px from the top, takes the rest of the height, scrolls inside. Drag down or tap the overlay to close.

**Hero photo:** full sheet width, height 232, object-cover, top corners follow the sheet radius.
- Drag handle: 36 × 4, radius 999, `white / 80%`, centered, 10 px from the top.
- Close button: 40 circle `surface`, `X` icon 20 `ink`, 14 px from the top and right.

**Content**, padding 24 sides, 20 top, gap as noted:
1. Row (space-between, align center): Chef's pick badge (only if signature) on the left; price "₩9,000" 24 / 800 `ink` on the right.
2. Name "Kimchi Jjigae", Display 30 / 800 `ink`, 10 px under.
3. Original name "김치찌개", 15 / 500 `muted`, 4 px under.
4. Description, 16 px under, Body 16 / 500 `muted`, line-height 1.5: "Slow-simmered aged kimchi stew with pork belly, soft tofu and green onion. Served with rice."
5. "What's inside", Heading 3 (17 / 700) `ink`, 20 px under.
6. Ingredient chips, 12 px under, wrap, gap 8. Chip height 36, padding X 14, radius 999, 15 / 500.
   - Diet-tagged ingredient: "Pork" with dot, `warning-soft` background, `warning` text, no border.
   - Plain ingredients: `surface`, border 1px `line`, `ink`: "Kimchi", "Tofu", "Green onion", "Rice".
7. Spice level card, 16 px under: `surface`, radius 16, border 1px `line`, padding 16, row space-between.
   - Left: "Spice level" 15 / 700 `ink`; under it "Medium — you can ask for milder" 12 / 500 `muted`.
   - Right: 3 `Flame` icons 18, gap 4. Filled `danger` for the level (Medium = 2), outline `line` for the rest.
   - Levels: 0 None (hide the card), 1 Mild, 2 Medium, 3 Hot.
8. Allergen box, 12 px under: `warning-soft`, radius 14, padding 14/16, row gap 10. `Info` icon 18 `warning`. Text 14 / 500 `warning`: "Contains soy, sesame and fish sauce. Ask staff if you have an allergy." Built from `Dish.allergens`. Hidden if none.

**Sticky bottom bar:** `surface`, top border 1px `line`, padding 16 20 + safe area, row gap 12.
- Large quantity stepper (left), value "1".
- Primary Large button (flex 1): "Add to order · ₩9,000" (price = unit price × qty, updates live).
- Tap → add to cart, close sheet, the order bar appears/updates.

---

## 05 · Your order

Image: `screens/mobile/05-your-order.png`

Background `background`. Padding X 20.

**Header** (top ~56 px, row gap 14):
- Back button 44 circle `surface`, border `line`, `ChevronLeft`.
- Title "Your order", Heading 1 (26 / 800) `ink`; under it "Hanok Kitchen · Seomyeon", 14 / 500 `muted`.

**Items card**, 20 px under: `surface`, radius 20, border 1px `line`. Rows padding 12/14, divider `line`, row gap 12.
- Photo 60 × 60 radius 12.
- Text column: name 16 / 700 `ink`; original name 12 / 500 `muted`; price 17 / 800 `ink`.
- Small stepper on the right (minus at 1 removes the item).

| Name | Original | Price |
|---|---|---|
| "Samgyeopsal" | "삼겹살" | "₩16,000" |
| "Kimchi Jjigae" | "김치찌개" | "₩9,000" |

Row price = unit price × qty.

**Note field**, 12 px under: Input height 48, radius 16, `MessageSquare` icon 20 `muted`, value "Less spicy, please" *(placeholder not in Figma: suggest "Add a note for the kitchen")*. Saved with the order; shown translated on the staff view.

**Summary card**, 12 px under: `surface`, radius 16, border `line`, padding 16.
- Row: "2 items" 14 / 500 `muted` · "₩25,000" 14 / 600 `ink`.
- Divider 1px `line`, 12 px margin.
- Row: "Total" 16 / 700 `ink` · "₩25,000" 26 / 800 `ink`.

**Info pill**, 12 px under: `sand`, radius 14, padding 12/14, `Info` icon 18 `muted`, text 13 / 500 `muted`: "No payment in the app — pay at the counter."

**Sticky bottom bar:** `surface`, top border `line`, padding 16 20 + safe area.
- Primary Large full-width button, `Hand` icon: "Show order to staff" → **06**.
- Under it, centered, 10 px gap: `Globe` 14 `muted` + "Your server will see it in Korean" 12 / 500 `muted`. "Korean" = the restaurant's menu language name in the guest's language.

*(Not in Figma: for an empty cart, show Heading 2 "Your order is empty" and a secondary button "Back to menu".)*

---

## 06 · Staff view

Image: `screens/mobile/06-staff-view.png`

Built for the server to read. **All text in the card is in the restaurant's menu language** (Korean here, Noto Sans KR). Full screen background `forest`. Padding X 16. Keep the screen awake (Wake Lock API) while open.

**Top line** (~64 px from top): `Hand` icon 22 `cream` + "Show this screen to your server", 16 / 700 white, gap 10. (Guest language.)

**Order card**, 20 px under: `surface`, radius 24, padding 24.
1. Header row (space-between, align start):
   - "주문서" Korean/Heading 30 / 700 `ink`; under it "한옥 키친 · 오후 7:42", 13 / 500 `muted` (restaurant name + time order was shown, Korean time format).
   - Pill: "손님 언어: English", `sand`, height 26, padding X 10, radius 999, 12 / 500 `ink`.
2. Divider 1px `line`, 16 px margin.
3. Item rows, gap 14, align center:
   - Qty square 44 × 44, radius 12, `forest`, number 20 / 700 white.
   - Name in menu language 24 / 700 `ink` (flex 1).
   - Line price 18 / 700 `muted`, right.

| Qty | Name | Price |
|---|---|---|
| 1 | "삼겹살" | "₩16,000" |
| 1 | "김치찌개" | "₩9,000" |

4. Request box (only if there is a note), 16 px under: `warning-soft`, radius 16, padding 16.
   - `MessageSquare` 16 `warning` + "요청 사항" 13 / 700 `warning`.
   - Translated note "덜 맵게 해 주세요" 20 / 700 `ink`, 6 px under.
   - Original "원문: “Less spicy, please”" 12 / 500 `muted`, 4 px under.
5. Divider, 20 px margin.
6. Total row: "합계 · 2개" 16 / 700 `ink` · "₩25,000" 30 / 800 `ink`.
7. Footer pill, 16 px under: full width, `sand`, radius 12, height 44, centered text "결제는 카운터에서 진행됩니다" 13 / 500 `muted`.

**Bottom button** (pinned 20 px above the bottom): full width, height 54, radius 16, background `white / 8%`, border 1px `white / 15%`, `ChevronLeft` 20 + "Back to my order" 16 / 700 white. → **05**.

Note: the order is not sent anywhere. The guest just shows this screen.

---

## 07 · No results

Image: `screens/mobile/07-no-results.png`

Search mode of the menu: the header, chips and tabs hide; the search input moves to the top (y ~56) and is focused.
- Input value "tteokbokki", `Search` icon 20 `terracotta`, clear button on the right: 28 circle `sand`, `X` 16 `ink` (clears and exits search).

**Empty state**, centered column, starts ~120 px under the input:
- 88 circle `sand`, `Search` icon 36 `muted`.
- "No dishes found", Heading 2 (22 / 800) `ink`, 20 px under.
- "We couldn’t find “tteokbokki” on this menu. Try another word or browse a category.", Body 15 / 500 `muted`, centered, max width 300, 10 px under. The quoted word is the search query.
- Label "BROWSE" (Label style, `muted`), 28 px under.
- Category chips, 12 px under, wrap, centered, gap 8. Chip height 36, padding X 16, radius 999, `surface`, border `line`, 14 / 600 `ink`: "Chef’s picks", "BBQ", "Stews", "Rice & Noodles", "Drinks". Tap → exit search and jump to that section.

---

## 08 · Menu unavailable

Image: `screens/mobile/08-menu-unavailable.png`

Shown on every guest route when `Restaurant.status = suspended` (set by the admin). Background `background`. Content centered vertically.
- 88 circle `warning-soft`, `Pause` icon 36 `warning`.
- "Menu not available", Heading 2 (22 / 800) `ink`, 20 px under.
- "This menu is turned off right now. Please ask the staff for a paper menu.", Body 15 / 500 `muted`, centered, max width 300, 10 px under.
- Footer, 32 px from the bottom, centered: "Powered by Oaziz Korea", 12 / 600 `muted / 70%`.

> Copy note: Figma still says "Powered by Oaziz Korea". The product was renamed, so ship **"Powered by Oaziz Menu"**.

---

## 09 · Back soon

Image: `screens/mobile/09-back-soon.png`

Shown on every guest route when the admin turns on **Maintenance mode** (super-admin → Settings). Background `background`. Content centered vertically.
- 88 circle `cream`, `Wrench` icon 34 `forest`.
- "We’ll be back soon", Heading 2 (22 / 800) `ink`, 20 px under.
- "The menu is being updated. Please try again in a few minutes.", Body 15 / 500 `muted`, centered, max width 300, 10 px under.
- Primary Large button, full width (margin X 16), 28 px under: `RefreshCw` icon + "Try again". Reloads the page.
- Footer, 32 px from the bottom: "Powered by Oaziz Korea" → ship **"Powered by Oaziz Menu"** (same note as 08).

---

## Copy notes

- Lines in *italics* marked "Not in Figma" are states the design does not show. Everything else is from Figma.

- Strings with `—` (em dash) in this file are exactly as in Figma: "No payment in the app — pay at the counter.", "Medium — you can ask for milder". Keep them, or swap for a comma if you want no em dashes in the product.
- Apostrophes and quotes in Figma are typographic: `’` and `“ ”`. Keep them.
- Prices are always Korean won with `₩` and comma grouping, never translated or converted.
