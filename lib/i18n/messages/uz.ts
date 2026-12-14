import type { Messages } from "./en";

/** Guest UI in Uzbek (Latin script: oʻ, gʻ use U+02BB). Same keys as en.ts. */
export const uz = {
  // 01 Language
  "language.greeting": "Welcome · 환영합니다 · Xush kelibsiz",
  "language.title": "Tilni tanlang",
  "language.subtitle": "Menyu, narxlar va tarkibni sizning tilingizda koʻrsatamiz.",
  "language.more": "Yana",
  "language.moreCount": "60+ til",
  "language.switchAnytime": "Tilni istalgan vaqtda oʻzgartirishingiz mumkin",

  // 02 Language search
  "languageSearch.placeholder": "Tilni qidirish",
  "languageSearch.suggested": "TAVSIYA ETILADI",
  "languageSearch.all": "BARCHA TILLAR",
  "languageSearch.current": "{language} · joriy",
  "languageSearch.back": "Orqaga",

  // 03 Menu
  "menu.openUntil": "{time} gacha ochiq",
  "menu.closedOpensAt": "Yopiq · {time} da ochiladi",
  "menu.closed": "Yopiq",
  "menu.searchPlaceholder": "Taom yoki masalliq qidiring",
  "menu.filter.all": "Hammasi",
  "menu.filter.vegetarian": "Vegetarian",
  "menu.filter.noPork": "Choʻchqa goʻshtisiz",
  "menu.filter.notSpicy": "Achchiq emas",
  "menu.chefsPicks": "Tavsiyalar",
  "menu.chefsPicksSub": "Egasining tanlovi",
  "menu.chefsPick": "Tavsiya",
  "menu.popular": "Mashhur",
  "menu.soldOut": "Tugagan",
  "menu.viewOrder": "Buyurtmani koʻrish",

  // Diet tags
  "tag.pork": "Choʻchqa goʻshti",
  "tag.beef": "Mol goʻshti",
  "tag.chicken": "Tovuq",
  "tag.seafood": "Dengiz mahsulotlari",
  "tag.vegetarian": "Vegetarian",
  "tag.spicy": "Achchiq",

  // 04 Dish detail
  "dish.whatsInside": "Tarkibi",
  "dish.spiceLevel": "Achchiqlik darajasi",
  "dish.spice.1": "Biroz achchiq — kamroq achchiq qilishni soʻrashingiz mumkin",
  "dish.spice.2": "Oʻrtacha achchiq — kamroq achchiq qilishni soʻrashingiz mumkin",
  "dish.spice.3": "Achchiq — kamroq achchiq qilishni soʻrashingiz mumkin",
  "dish.allergens": "Tarkibida {allergens} bor. Allergiyangiz boʻlsa, xodimdan soʻrang.",
  "dish.addToOrder": "Buyurtmaga qoʻshish · {price}",
  "dish.close": "Yopish",

  // Allergens (joined into dish.allergens)
  "allergen.soy": "soya",
  "allergen.sesame": "kunjut",
  "allergen.fish": "baliq sousi",
  "allergen.peanut": "yeryongʻoq",
  "allergen.crustacean": "qisqichbaqasimonlar",
  "allergen.milk": "sut",
  "allergen.egg": "tuxum",
  "allergen.wheat": "bugʻdoy",
  "list.and": " va ",

  // 05 Your order
  "order.title": "Buyurtmangiz",
  "order.notePlaceholder": "Oshxona uchun izoh qoldiring",
  "order.itemCount.one": "{count} ta taom",
  "order.itemCount.other": "{count} ta taom",
  "order.total": "Jami",
  "order.payAtCounter": "Ilovada toʻlov yoʻq — kassada toʻlang.",
  "order.showToStaff": "Buyurtmani xodimga koʻrsatish",
  "order.serverLanguage": "Ofitsiant buni {language} tilida koʻradi",
  "order.empty": "Buyurtmangiz boʻsh",
  "order.backToMenu": "Menyuga qaytish",

  // 06 Staff view
  "staff.showThisScreen": "Bu ekranni ofitsiantga koʻrsating",
  "staff.backToOrder": "Buyurtmamga qaytish",

  // 07 No results
  "search.noResultsTitle": "Taom topilmadi",
  "search.noResultsBody": "Bu menyuda “{query}” topilmadi. Boshqa soʻz bilan qidiring yoki boʻlimlarni koʻring.",
  "search.browse": "BOʻLIMLAR",
  "search.clear": "Qidiruvni tozalash",

  // 08 Menu unavailable
  "unavailable.title": "Menyu mavjud emas",
  "unavailable.body": "Bu menyu hozir oʻchirilgan. Xodimdan qogʻoz menyu soʻrang.",

  // 09 Back soon
  "backSoon.title": "Tez orada qaytamiz",
  "backSoon.body": "Menyu yangilanmoqda. Bir necha daqiqadan soʻng qayta urinib koʻring.",
  "backSoon.tryAgain": "Qayta urinish",

  "filters.noResultsBody": "Bu filtrlarga mos taom yoʻq. Bittasini olib tashlab koʻring.",

  "poweredBy": "Powered by Oaziz Menu",

  // Fits "… {language} tilida koʻradi"
  "langName.en": "ingliz",
  "langName.ko": "koreys",
  "langName.uz": "oʻzbek",
  "langName.ru": "rus",
  "langName.zh": "xitoy",

  "a11y.back": "Orqaga",
  "a11y.close": "Yopish",
  "a11y.add": "{dish} qoʻshish",
  "a11y.addOne": "Bitta qoʻshish",
  "a11y.removeOne": "Bitta kamaytirish",
  "a11y.changeLanguage": "Tilni oʻzgartirish",
  "a11y.categories": "Menyu boʻlimlari",
  "a11y.filters": "Filtrlar",
} satisfies Messages;
