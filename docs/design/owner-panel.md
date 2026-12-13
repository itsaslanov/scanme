# Owner panel

Figma page: **Owner panel**. 7 desktop screens, each 1440 × 900. Reference images: `screens/owner-panel/`.

- Domain: `app.oaziz.kr`. Auth: Better Auth (email + password, Google). Role `owner`.
- **UI language is Korean.** Text renders in Noto Sans KR (see foundations → Font stack); numbers, prices and emails use Plus Jakarta Sans.
- The owner only ever sees and edits the menu in the restaurant's **menu language** (`Restaurant.menuLanguage`). No translations appear anywhere in this panel.
- Use tokens and components from `foundations.md`. Lines marked *"Not in Figma"* are states the design does not show.

Sample data: restaurant "한옥 키친" (Hanok Kitchen), area "부산 서면", owner "김 사장님", email "kim@hanokkitchen.kr", 24 dishes.

| ID | Screen | Route | Image |
|---|---|---|---|
| A | Login | `/login` | `a-login.png` |
| A2 | Sign up | `/signup` | `a2-sign-up.png` |
| A3 | Forgot password | `/forgot-password` | `a3-forgot-password.png` |
| B | Menu editor | `/menu` (default after login) | `b-menu-editor.png` |
| C | QR codes | `/qr` | `c-qr-code.png` |
| D | Restaurant info | `/restaurant` | `d-restaurant-info.png` |
| E | Settings | `/settings` | `e-settings.png` |

---

## App shell (B to E)

Row layout, full height 900 (100vh):
- **Sidebar**, fixed width 248, background `forest` (component below).
- **Content**, flex 1, background `background`, padding 28 top, 32 sides, scrolls.

**Page header** (top of every content page, row, space-between, align start):
- Title: 28 / 700 `ink` (Korean/Heading at 28). Example "메뉴".
- Subtitle, 6 px under: 14 / 500 `muted`.
- Right: page actions (buttons, Medium size, gap 10).
- 24 px gap to the page body.

**Cards** in the content: `surface`, radius 20, border 1px `line`, padding 24. Card title 18 / 700 `ink`; card subtitle 13 / 500 `muted`, 4 px under.

### Sidebar (component "Sidebar")

248 × 900, background `forest`, padding 16, column.

1. **Logo row** (padding 8 4, gap 10): 34 circle `terracotta` with `Utensils` 18 white + "Oaziz Menu" 19 / 700 white (-2%).
2. **Restaurant card**, 16 px under: background `white / 7%`, radius 12, padding 12, row gap 10.
   - Avatar 34 × 34, radius 8, `cream`, initials "HK" 13 / 800 `ink`.
   - "한옥 키친" 15 / 700 white; "부산 서면" 12 / 500 `white / 60%`.
3. **Section label** "관리", 11 / 600 `white / 50%`, 24 px under, padding X 8.
4. **Nav**, 8 px under, column gap 4. Item: height 40, radius 10, padding X 12, gap 12, icon 18, label 15 / 500 `white / 85%`.
   - Active item: background `white / 10%`, label 15 / 700 white.
   - Count badge (right): pill height 20, padding X 7, `terracotta`, 11 / 700 white.

| Icon | Label | Route | Badge |
|---|---|---|---|
| `List` | "메뉴" | `/menu` | dish count, e.g. "24" |
| `QrCode` | "QR 코드" | `/qr` | |
| `House` | "매장 정보" | `/restaurant` | |
| `SlidersHorizontal` | "설정" | `/settings` | |

5. **Footer** (bottom, row, align center, gap 10, padding 8):
   - Avatar 32 circle `white / 10%`, initial "김" 13 / 700 white.
   - "김 사장님" 14 / 700 white; "사장님" 12 / 500 `white / 55%`.
   - Spacer, then "KO" pill (height 24, padding X 8, radius 999, `white / 10%`, 11 / 700 white) = UI language switch.
   - `LogOut` icon 18 `white / 70%` = sign out.

---

## Auth layout (A, A2, A3)

Row, full screen 1440 × 900:

**Left brand panel** (width 640, background `forest`, padding 52 56, column):
- Decorative circles: large circle `white / 5%` top-right (partly off the panel), dark brown circle `#3A3226 / 60%` bottom-left (partly off).
- Logo row: 36 circle `terracotta` + `Utensils` white + "Oaziz Menu" 20 / 700 white.
- Headline, ~110 px under the logo: "한 번 만든 메뉴,\n모든 언어로." (two lines), 46 / 700 white, line-height 1.25.
- Body, 20 px under: "메뉴는 한국어로 한 번만 입력하세요. 손님은 테이블의 QR 코드를 스캔해 가격, 사진, 재료까지 자신의 언어로 확인합니다." 16 / 400 `white / 75%`, max width 470, line-height 1.6.
- Language chips, 16 px under, gap 8: "English", "한국어", "O‘zbekcha", "Русский", "中文". Chip height 32, padding X 12, radius 999, background `white / 8%`, border 1px `white / 15%`, 13 / 600 white.
- Preview card (absolute, bottom-left ~ x 56, y 610): sample dish card 248 wide, `surface`, radius 16, floating shadow, padding 10, row gap 12: photo 68 radius 10 (samgyeopsal), "Samgyeopsal" 15 / 700, "삼겹살 · Grilled pork belly" 11 `muted`, "₩16,000" 15 / 800 + "Pork" tag. A 60 × 60 `cream` tile radius 12 with `QrCode` 30 `forest` overlaps its top-right corner.
- Footer (bottom): "© 2026 Oaziz Menu · 부산" 12 / 500 `white / 40%`.

**Right form panel** (flex 1, background `background`): form column **400 wide**, centered horizontally, vertically centered.
- Form title 32 / 700 `ink`. Subtitle 14 / 500 `muted`, 6 px under.
- Fields: label 13 / 600 `ink`, 8 px to the Input (height 48, radius 12). 20 px between fields.
- Primary button Large, full width.

---

## A · Login

Image: `screens/owner-panel/a-login.png`

Form (top to bottom):
1. Title "다시 오신 걸 환영해요". Subtitle "로그인하고 매장 메뉴를 관리하세요."
2. Label "이메일". Input (focused state in the mock), `Mail` icon, placeholder "owner@restaurant.com".
3. Label "비밀번호". Input, `Lock` icon, value masked "••••••••••", trailing `Eye` icon 18 `muted` (toggle show/hide).
4. Row (space-between), 16 px under:
   - Checkbox 18 × 18, radius 5, checked = `forest` fill + white check; label "로그인 상태 유지" 13 / 500 `ink`.
   - Link "비밀번호를 잊으셨나요?" 13 / 600 `terracotta` → A3.
5. Primary Large button, 20 px under: "로그인" + `ArrowRight`.
6. Divider with text, 20 px under: two 1px `line` rules with "또는" 12 / 500 `muted` in the middle.
7. Secondary Large button, full width: `Globe` icon + "Google로 계속하기". *(Use the Google "G" logo in code; Figma shows a globe placeholder.)*
8. Footer, 20 px under, centered: "처음이신가요?" 13 / 500 `muted` + "회원가입" 13 / 700 `terracotta` → A2.

Errors *(not in Figma)*: wrong email/password → input border `danger` + caption under the password field in `danger`.

---

## A2 · Sign up

Image: `screens/owner-panel/a2-sign-up.png`

Form (fields 16 px apart in this screen):
1. Title "매장 등록하기". Subtitle "무료로 시작하세요. 몇 분이면 메뉴를 만들 수 있어요."
2. Label "매장 이름". Input (focused in the mock), `House` icon, value "한옥 키친".
3. Label "이메일". Input, `Mail` icon, value "kim@hanokkitchen.kr".
4. Label "비밀번호". Input, `Lock` icon, masked, `Eye` toggle. Hint: "8자 이상, 숫자를 포함해 주세요".
5. Label "메뉴 언어". Select (Input style), `Globe` icon, value "한국어", trailing `ChevronDown`. Hint: "메뉴를 작성할 언어예요. 손님은 자신의 언어로 자동 번역된 메뉴를 봅니다." Default = Korean. Options = all supported languages in their native names. Saves `Restaurant.menuLanguage`.
6. Checkbox (checked): "이용약관 및 개인정보 처리방침에 동의합니다" 13 / 600 `ink`. Required.
7. Primary Large button: "무료로 시작하기" + `ArrowRight`.
8. Footer centered: "이미 계정이 있으신가요?" `muted` + "로그인" 700 `terracotta` → A.

On success: create `User` (role owner) + `Restaurant` (slug from the name, status `active`), go to B (empty menu).

---

## A3 · Forgot password

Image: `screens/owner-panel/a3-forgot-password.png`

Form:
1. Back link: `ChevronLeft` 14 + "로그인으로 돌아가기" 13 / 500 `muted` → A. 16 px above the title.
2. Title "비밀번호 재설정". Subtitle "가입한 이메일을 입력하면 재설정 링크를 보내드려요."
3. Label "이메일". Input (focused), `Mail` icon, value "kim@hanokkitchen.kr".
4. Primary Large button: "재설정 링크 보내기" + `ArrowRight`.
5. Success alert (after submit), 16 px under: `success-soft`, radius 12, padding 12/14, `Info` icon 16 `success`, text 13 / 500 `success`: "메일을 보냈어요. 받은편지함(또는 스팸함)을 확인해 주세요. 링크는 30분 동안 유효해요."

---

## B · Menu editor

Image: `screens/owner-panel/b-menu-editor.png`

**Header:**
- Title "메뉴". Subtitle "메뉴 24개 · 카테고리 4개 · 대표 메뉴 2개 · 2분 전 저장됨" (live counts + last saved time).
- Actions: Secondary Medium `Eye` "손님 화면 미리보기" (opens the guest menu in a new tab) · Primary Medium `Plus` "메뉴 추가" (opens an empty editor panel).

**Body:** 3 columns, gap 20, align start: Categories (220) · Dish list (flex, ~455) · Edit panel (400).

### Column 1: Categories card

Card padding 16.
- Header row: "카테고리" 16 / 700 `ink` + add button 28 × 28 radius 8 `sand` with `Plus` 16 `ink` (adds a category).
- Rows, 12 px under, gap 2. Row height 40, radius 10, padding X 10, gap 8: `GripVertical` 14 `line`-dark handle, name 15 / 500 `ink`, count right 13 / 500 `muted`.
- Selected row: background `selected`, name and count `terracotta`, name 700.

| Name | Count |
|---|---|
| "전체" (all, selected, not draggable) | 24 |
| "구이" | 8 |
| "찌개" | 7 |
| "밥 · 면" | 6 |
| "음료" | 3 |

Drag to reorder. Click to filter the list.

### Column 2: Dish list

- Search input (height 44, radius 12, `Search` icon, placeholder "메뉴 검색"), 12 px above the list.
- List card: `surface`, radius 16, border `line`, rows with 1px `line` dividers.
- Row: height ~74, padding 12 14, row gap 12:
  - `GripVertical` handle 14 `muted / 50%`.
  - Thumbnail 48 × 48 radius 10.
  - Text column: name 15 / 700 `ink` + `Star` 13 filled `terracotta` if signature; tags under it (Diet tag style, height 20, 11 / 600, gap 6).
  - Right column (align end, gap 8): price 15 / 800 `ink`; Toggle (on = available, off = sold out).
- **Selected row:** background `selected`, border 1.5px `terracotta`, radius 14 (sits inset in the list).
- **Sold-out row** (toggle off): thumbnail and text at 50% opacity, extra "품절" tag (ink).

| Name | Signature | Tags | Price | Available |
|---|---|---|---|---|
| "삼겹살" | ★ | 돼지고기 | "₩16,000" | on |
| "김치찌개" (selected) | ★ | 돼지고기, 매운맛 | "₩9,000" | on |
| "비빔밥" | | 채식 | "₩10,000" | on |
| "닭갈비" | | 닭고기, 매운맛, 품절 | "₩14,000" | off |

- Hint under the list, 12 px: `GripVertical` 12 + "끌어서 순서 변경 · 스위치로 품절 표시", 12 / 500 `muted`.
- Toggling saves immediately. Dragging saves the new `sortOrder`.

### Column 3: Edit panel ("메뉴 수정")

Card `surface`, radius 20, border `line`. Padding 20. Scrolls inside. Sticky footer.

1. Header row: "메뉴 수정" 20 / 700 `ink` + language chip (`Globe` 12 + "한국어", height 22, `sand`, radius 999, 11 / 600 `muted`) = shows the menu language the owner writes in. Close button 32 circle `sand` `X` 16 at the right.
2. Photo + fields row, 16 px under, gap 14:
   - Photo 100 × 100, radius 14, with a chip at the bottom-left: `Camera` 12 + "사진 변경", height 24, `surface / 90%`, radius 999, 11 / 600 `ink`. Click → upload.
   - Right column:
     - Label "메뉴 이름" (13 / 500 `muted`). Input (focused in the mock) value "김치찌개".
     - Row, gap 10, 12 px under: Label "가격" + Input value "₩ 9,000" (numbers only, ₩ prefix) · Label "카테고리" + Select value "찌개" `ChevronDown`.
3. **Signature toggle row**, 16 px under: background `selected`, border 1px `terracotta / 30%`, radius 14, padding 12 16, row gap 12.
   - `Star` 18 filled `terracotta`.
   - "대표 메뉴로 표시" 15 / 700 `ink`; under it "손님 메뉴 맨 위에 ‘Chef's pick’으로 보여요" 12 / 500 `muted`.
   - Toggle (on). Saves `Dish.isSignature`.
4. Label "설명", 16 px under. Textarea (Input style, min height 64, padding 12 14), value "묵은지와 돼지고기, 두부, 대파를 넣고 푹 끓인 찌개. 공깃밥 포함."
5. Label "맵기", 16 px under. Segmented control: "없음" · `Flame` "순한맛" · `Flame×2` "보통" (selected) · `Flame×3` "매운맛". Saves `Dish.spiceLevel` 0–3.
6. Label "재료 · 식단", 16 px under. Chips (wrap, gap 6). Chip height 30, padding X 12, radius 999, `surface`, border `line`, 13 / 500 `ink`.
   - Selected chip: `warning-soft` background, border `warning / 40%`, text `warning` 700, leading `Check` 13.
   - Options: "돼지고기" (selected), "소고기", "닭고기", "해산물", "채식". Saves `Dish.dietTags`.
7. Label "알레르기 유발 성분", 12 px under. Same chips; selected = `danger-soft` background, border `danger / 40%`, text `danger` 700, `Check`.
   - Options: "대두" (sel), "참깨" (sel), "생선" (sel), "땅콩", "갑각류", "우유", "달걀", "밀". Saves `Dish.allergens`.
8. Info box, 16 px under: `success-soft`, radius 12, padding 12 14, `Info` 16 `success`, text 13 / 500 `success`: "손님 데이터가 쌓이면 ‘인기’ 배지가 자동으로 추가돼요."
9. **Footer** (sticky, top border `line`, padding 16 20): text button "메뉴 삭제" 14 / 700 `danger` (left, confirm first) · Primary Medium "저장하기" (right).

On save: write the dish in the menu language, then (server side) translate name + description into the guest languages and cache in `DishTranslation`.

---

## C · QR codes

Image: `screens/owner-panel/c-qr-code.png`

**Header:** Title "QR 코드". Subtitle "매장 전체에 QR 코드 하나면 충분해요. 메뉴를 수정해도 QR은 바뀌지 않아요." Action: Primary Medium `Download` "QR 다운로드".

**Body:** 2 columns, gap 20: main card (flex 1, ~565) · table card (~318).

### Main card "우리 매장 QR"

- Title "우리 매장 QR"; subtitle "테이블, 창문, 영수증 어디에 붙여도 같은 코드예요."
- Row, 20 px under, gap 24:
  - QR tile 196 × 196: `surface`, border 1px `line`, radius 16, padding 16; QR code in `forest`, encodes `https://menu.oaziz.kr/{slug}`.
  - Right column (flex 1, gap 12):
    1. Label "메뉴 링크" 12 / 500 `muted`. Link field: `sand`, radius 12, height 44, padding 0 6 0 14: `Link` 16 `muted` + "menu.oaziz.kr/hanok-kitchen" 14 / 500 `ink` + button on the right "복사" with `Copy` 14 (height 32, `surface`, radius 8, 13 / 700). Copies the full URL; *(not in Figma)* show a toast "복사했어요".
    2. Two stat tiles (gap 12, each flex 1): `surface`, border `line`, radius 14, padding 12 14.
       - `ScanLine` 14 + "이번 달 스캔" 12 `muted`; value "1,284" 22 / 800 `ink`.
       - `Globe` 14 + "가장 많이 본 언어" 12 `muted`; value "영어" 22 / 800 `ink`.
    3. Download buttons (3, equal width, gap 10, Medium): Primary `Download` "PNG" · Secondary `Download` "SVG" · Secondary `Download` "PDF".
- Info box, 20 px under: `success-soft`, radius 12, padding 12 16, `Info` 16 `success`, text 14 / 500 `success`: "한 번만 인쇄하세요. 가격이나 메뉴를 바꾸면 손님 화면에 바로 반영돼요."

### Table card "테이블 카드"

- Header: "테이블 카드" 17 / 700 `ink` + badge "A6" (height 22, `sand`, radius 999, 11 / 700 `muted`).
- Preview area, 12 px under: `sand`, radius 16, padding 20, card centered.
- **Table card preview** (A6 ratio, ~222 × 260): background = selected card colour (`forest` by default), radius 20, floating shadow, padding 20, column centered, gap 10:
  - Logo 32 circle `terracotta` + `Utensils` white.
  - Restaurant name "Hanok Kitchen" 20 / 700 white (always the English/romanized name).
  - QR on a white tile, radius 14, padding 10, QR `forest`, ~142 px.
  - `ScanLine` 14 + "Scan for the menu" 14 / 600 white.
  - Line "메뉴 보기  Menyuni ko‘rish  Меню  扫码看菜单" 10 / 500 `white / 60%`.
- Label "카드 색상" 12 / 500 `muted`, 16 px under.
- Swatches row, 8 px under, gap 10: 32 circles: `forest` (selected: white `Check` 14 + 2px `terracotta` ring with 2px gap), `terracotta`, `cream`, `ink`. On `cream` the card text switches to `ink`.
- Buttons, 16 px under, gap 10, equal width, Medium: Secondary `Download` "PNG" · Primary `Printer` "인쇄" (print layout at A6).

---

## D · Restaurant info

Image: `screens/owner-panel/d-restaurant-info.png`

**Header:** Title "매장 정보". Subtitle "손님이 메뉴 상단에서 보는 정보예요." Action: Primary Medium "저장하기".

**Body:** 2 columns, gap 20: info card (~565) · hours card (~318).

### Info card

1. **Cover image**: full card width, height 150, radius 14, object-cover. Chip at bottom-left (12 px inset): `Camera` 13 + "커버 변경", height 28, `surface / 90%`, radius 999, 12 / 600 `ink`.
2. **Logo row**, 16 px under, row space-between:
   - 64 circle `terracotta` with `Utensils` 28 white (or uploaded logo).
   - "로고" 15 / 700 `ink`; "PNG 또는 JPG, 400 × 400 이상" 12 / 500 `muted`.
   - Secondary Medium `Upload` "업로드".
3. Label "매장 이름", 16 px under. Input value "한옥 키친".
4. Row, gap 12, 16 px under:
   - Label "음식 종류". Select value "한식 구이 · 찌개" `ChevronDown`.
   - Label "전화번호". Input `Phone` icon, value "051-123-4567".
5. Label "주소", 16 px under. Input `MapPin` icon, value "부산 부산진구 서면로 12, 2층". Hint: "손님에게는 ‘부산 서면’으로 표시돼요" (the short area label shown to guests is derived from the address).
6. Label "메뉴 언어", 16 px under. Select `Globe` icon, value "한국어", `ChevronDown`. Hint: "메뉴를 작성하는 언어예요. 예: 베트남 식당은 베트남어. 손님은 원하는 언어로 볼 수 있어요."

Input labels on this screen: 12 / 500 `muted`.

### Hours card "영업시간"

- Header: "영업시간" 17 / 700 `ink` + Status badge "영업 중" (success, computed from current time and hours).
- Day rows, 16 px under, gap 10. Row height 40, align center: Toggle · day 15 / 500 `ink` (flex 1) · time pill (height 30, padding X 10, `sand`, radius 8, `Clock` 13 + time 13 / 600 `ink`, e.g. "11:00 – 22:00"). Click pill → time picker.
- Toggle off: day text `muted`, pill replaced by "휴무" 13 / 500 `muted`.

| Day | On | Hours |
|---|---|---|
| "월요일" | on | "11:00 – 22:00" |
| "화요일" | on | "11:00 – 22:00" |
| "수요일" | on | "11:00 – 22:00" |
| "목요일" | on | "11:00 – 22:00" |
| "금요일" | on | "11:00 – 23:00" |
| "토요일" | on | "12:00 – 23:00" |
| "일요일" | off | "휴무" |

- Link, 16 px under: "+ 브레이크 타임 추가 (예: 15:00 – 17:00)" 13 / 700 `terracotta`.

Guest menu uses these hours for "Open until 22:00".

---

## E · Settings

Image: `screens/owner-panel/e-settings.png`

**Header:** Title "설정". Subtitle "계정과 손님에게 보이는 메뉴 설정". No actions.

**Body:** 2 columns, gap 20: left (~565, cards stacked gap 20) · right (~318, cards stacked gap 20).

### Card "계정" (left)

Title "계정". Rows, 16 px under, gap 16. Row: icon tile 36 × 36 radius 10 `sand` with icon 18 `ink` · column (label 12 / 500 `muted`, value 15 / 600 `ink`) · action text right 13 / 700 `terracotta`.

| Icon | Label | Value | Action |
|---|---|---|---|
| `User` | "이름" | "김 사장님" | "수정" |
| `Mail` | "이메일" | "kim@hanokkitchen.kr" | "변경" |
| `Lock` | "비밀번호" | "3개월 전 변경" | "변경" |

### Card "메뉴 표시" (left)

Title "메뉴 표시"; subtitle "손님에게 보이는 메뉴 정보". Toggle rows, 16 px under, gap 18. Row: column (label 15 / 600 `ink`, hint 12 / 500 `muted`) · Toggle right.

| Label | Hint | Default | Effect on guest app |
|---|---|---|---|
| "메뉴 사진" | "메뉴 목록에 사진 표시" | on | show dish photos in the list |
| "재료 태그" | "돼지고기, 채식 등" | on | show diet tags |
| "알레르기 안내" | "메뉴 상세에 표시" | on | show the allergen box on dish detail |
| "맵기" | "매운 메뉴에 맵기 단계 표시" | on | show spice level |
| "품절 메뉴" | "숨기지 않고 흐리게 표시" | off | on = show sold-out dishes faded; off = hide them |

### Card "알림" (right)

Title "알림". One toggle row: "주간 리포트" / "매주 월요일, 스캔 수와 인기 메뉴", on.

### Card "위험 구역" (right)

Background `danger-soft` at ~60%, border 1px `danger / 30%`, radius 20, padding 24.
- Title "위험 구역" 16 / 700 `danger`.
- Text "매장을 삭제하면 메뉴가 사라지고 QR 코드도 작동하지 않아요." 13 / 500 `ink / 70%`, 8 px under.
- Button, 16 px under: `surface` background, border 1px `danger`, radius 10, height 38, padding X 14, `Trash2` 16 + "매장 삭제" 14 / 700 `danger`. Opens a confirm dialog *(dialog not in Figma)*.
