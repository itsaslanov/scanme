/**
 * Guest app UI strings: the source dictionary and the fallback for every
 * language. Copy is exact from docs/design/mobile.md; keep typographic quotes.
 *
 * Other languages must have the same keys (`satisfies Messages`), so a missing
 * key is a type error, not an empty label.
 */
export const en = {
  // 01 Language
  "language.greeting": "Welcome · 환영합니다 · Xush kelibsiz",
  "language.title": "Choose your language",
  "language.subtitle": "We’ll show the menu, prices and ingredients in your language.",
  "language.more": "More",
  "language.moreCount": "60+ languages",
  "language.switchAnytime": "You can switch language anytime",

  // 02 Language search
  "languageSearch.placeholder": "Search any language",
  "languageSearch.suggested": "SUGGESTED",
  "languageSearch.all": "ALL LANGUAGES",
  "languageSearch.current": "{language} · current",
  "languageSearch.back": "Back",

  // 03 Menu
  "menu.openUntil": "Open until {time}",
  "menu.closedOpensAt": "Closed · Opens {time}",
  "menu.closed": "Closed",
  "menu.searchPlaceholder": "Search dishes or ingredients",
  "menu.filter.all": "All",
  "menu.filter.vegetarian": "Vegetarian",
  "menu.filter.noPork": "No pork",
  "menu.filter.notSpicy": "Not spicy",
  "menu.chefsPicks": "Chef’s picks",
  "menu.chefsPicksSub": "Recommended by the owner",
  "menu.chefsPick": "Chef’s pick",
  /** Data-based badge: dishes guests add to their order most. */
  "menu.popular": "Popular",
  "menu.soldOut": "Sold out",
  "menu.viewOrder": "View order",

  // Diet tags
  "tag.pork": "Pork",
  "tag.beef": "Beef",
  "tag.chicken": "Chicken",
  "tag.seafood": "Seafood",
  "tag.vegetarian": "Vegetarian",
  "tag.spicy": "Spicy",

  // 04 Dish detail
  "dish.whatsInside": "What’s inside",
  "dish.spiceLevel": "Spice level",
  "dish.spice.1": "Mild — you can ask for milder",
  "dish.spice.2": "Medium — you can ask for milder",
  "dish.spice.3": "Hot — you can ask for milder",
  "dish.allergens": "Contains {allergens}. Ask staff if you have an allergy.",
  "dish.addToOrder": "Add to order · {price}",
  "dish.close": "Close",

  // Allergens (joined into dish.allergens)
  "allergen.soy": "soy",
  "allergen.sesame": "sesame",
  "allergen.fish": "fish sauce",
  "allergen.peanut": "peanuts",
  "allergen.crustacean": "shellfish",
  "allergen.milk": "milk",
  "allergen.egg": "egg",
  "allergen.wheat": "wheat",
  "list.and": " and ",

  // 05 Your order
  "order.title": "Your order",
  "order.notePlaceholder": "Add a note for the kitchen",
  "order.itemCount.one": "{count} item",
  "order.itemCount.other": "{count} items",
  "order.total": "Total",
  "order.payAtCounter": "No payment in the app — pay at the counter.",
  "order.showToStaff": "Show order to staff",
  "order.serverLanguage": "Your server will see it in {language}",
  "order.empty": "Your order is empty",
  "order.backToMenu": "Back to menu",

  // 06 Staff view (guest-language parts only; the card uses staff messages)
  "staff.showThisScreen": "Show this screen to your server",
  "staff.backToOrder": "Back to my order",

  // 07 No results
  "search.noResultsTitle": "No dishes found",
  "search.noResultsBody": "We couldn’t find “{query}” on this menu. Try another word or browse a category.",
  "search.browse": "BROWSE",
  "search.clear": "Clear search",

  // 08 Menu unavailable
  "unavailable.title": "Menu not available",
  "unavailable.body": "This menu is turned off right now. Please ask the staff for a paper menu.",

  // 09 Back soon
  "backSoon.title": "We’ll be back soon",
  "backSoon.body": "The menu is being updated. Please try again in a few minutes.",
  "backSoon.tryAgain": "Try again",

  // Filters with no matches (not in Figma)
  "filters.noResultsBody": "No dishes match these filters. Try removing one.",

  // Shared
  "poweredBy": "Powered by Oaziz Menu",

  // Language names, in the form that fits "order.serverLanguage"
  "langName.en": "English",
  "langName.ko": "Korean",
  "langName.uz": "Uzbek",
  "langName.ru": "Russian",
  "langName.zh": "Chinese",

  // Accessibility labels (not visible; not in Figma)
  "a11y.back": "Back",
  "a11y.close": "Close",
  "a11y.add": "Add {dish}",
  "a11y.addOne": "Add one",
  "a11y.removeOne": "Remove one",
  "a11y.changeLanguage": "Change language",
  "a11y.categories": "Menu categories",
  "a11y.filters": "Filters",
} as const;

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;
