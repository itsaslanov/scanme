import type { Messages } from "./en";

/** Guest UI in Korean. Same keys as en.ts. */
export const ko = {
  // 01 Language
  "language.greeting": "Welcome · 환영합니다 · Xush kelibsiz",
  "language.title": "언어를 선택하세요",
  "language.subtitle": "메뉴, 가격, 재료를 선택한 언어로 보여드려요.",
  "language.more": "더보기",
  "language.moreCount": "60개 이상 언어",
  "language.switchAnytime": "언제든지 언어를 바꿀 수 있어요",

  // 02 Language search
  "languageSearch.placeholder": "언어 검색",
  "languageSearch.suggested": "추천",
  "languageSearch.all": "전체 언어",
  "languageSearch.current": "{language} · 현재 언어",
  "languageSearch.back": "뒤로",

  // 03 Menu
  "menu.openUntil": "{time}까지 영업",
  "menu.closedOpensAt": "영업 종료 · {time} 오픈",
  "menu.closed": "영업 종료",
  "menu.searchPlaceholder": "메뉴나 재료 검색",
  "menu.filter.all": "전체",
  "menu.filter.vegetarian": "채식",
  "menu.filter.noPork": "돼지고기 제외",
  "menu.filter.notSpicy": "안 매운 메뉴",
  "menu.chefsPicks": "사장님 추천",
  "menu.chefsPicksSub": "사장님이 직접 고른 메뉴",
  "menu.chefsPick": "추천",
  "menu.popular": "인기",
  "menu.soldOut": "품절",
  "menu.viewOrder": "주문 보기",

  // Diet tags
  "tag.pork": "돼지고기",
  "tag.beef": "소고기",
  "tag.chicken": "닭고기",
  "tag.seafood": "해산물",
  "tag.vegetarian": "채식",
  "tag.spicy": "매운맛",

  // 04 Dish detail
  "dish.whatsInside": "들어간 재료",
  "dish.spiceLevel": "맵기",
  "dish.spice.1": "약간 매움 — 덜 맵게 요청할 수 있어요",
  "dish.spice.2": "보통 매움 — 덜 맵게 요청할 수 있어요",
  "dish.spice.3": "매움 — 덜 맵게 요청할 수 있어요",
  "dish.allergens": "{allergens} 포함. 알레르기가 있으면 직원에게 말씀해 주세요.",
  "dish.addToOrder": "주문에 담기 · {price}",
  "dish.close": "닫기",

  // Allergens (joined into dish.allergens)
  "allergen.soy": "대두",
  "allergen.sesame": "참깨",
  "allergen.fish": "액젓",
  "allergen.peanut": "땅콩",
  "allergen.crustacean": "갑각류",
  "allergen.milk": "우유",
  "allergen.egg": "달걀",
  "allergen.wheat": "밀",
  "list.and": ", ",

  // 05 Your order
  "order.title": "내 주문",
  "order.notePlaceholder": "주방에 요청 사항 남기기",
  "order.itemCount.one": "{count}개",
  "order.itemCount.other": "{count}개",
  "order.total": "합계",
  "order.payAtCounter": "앱에서는 결제하지 않아요 — 카운터에서 결제해 주세요.",
  "order.showToStaff": "직원에게 주문 보여주기",
  "order.serverLanguage": "직원에게는 {language}로 보여요",
  "order.empty": "주문이 비어 있어요",
  "order.backToMenu": "메뉴로 돌아가기",

  // 06 Staff view
  "staff.showThisScreen": "이 화면을 직원에게 보여주세요",
  "staff.backToOrder": "내 주문으로 돌아가기",

  // 07 No results
  "search.noResultsTitle": "메뉴를 찾지 못했어요",
  "search.noResultsBody": "이 메뉴에서 “{query}”을(를) 찾지 못했어요. 다른 단어로 검색하거나 카테고리를 둘러보세요.",
  "search.browse": "둘러보기",
  "search.clear": "검색어 지우기",

  // 08 Menu unavailable
  "unavailable.title": "메뉴를 볼 수 없어요",
  "unavailable.body": "지금은 메뉴가 꺼져 있어요. 직원에게 종이 메뉴를 요청해 주세요.",

  // 09 Back soon
  "backSoon.title": "곧 돌아올게요",
  "backSoon.body": "메뉴를 업데이트하고 있어요. 몇 분 뒤에 다시 시도해 주세요.",
  "backSoon.tryAgain": "다시 시도",

  "filters.noResultsBody": "조건에 맞는 메뉴가 없어요. 필터를 하나 빼 보세요.",

  "poweredBy": "Powered by Oaziz Menu",

  "langName.en": "영어",
  "langName.ko": "한국어",
  "langName.uz": "우즈베크어",
  "langName.ru": "러시아어",
  "langName.zh": "중국어",

  "a11y.back": "뒤로",
  "a11y.close": "닫기",
  "a11y.add": "{dish} 담기",
  "a11y.addOne": "하나 추가",
  "a11y.removeOne": "하나 빼기",
  "a11y.changeLanguage": "언어 변경",
  "a11y.categories": "메뉴 카테고리",
  "a11y.filters": "필터",
} satisfies Messages;
