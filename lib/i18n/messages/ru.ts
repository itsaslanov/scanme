import type { Messages } from "./en";

/** Guest UI in Russian. Same keys as en.ts. */
export const ru = {
  // 01 Language
  "language.greeting": "Welcome · 환영합니다 · Xush kelibsiz",
  "language.title": "Выберите язык",
  "language.subtitle": "Покажем меню, цены и состав блюд на вашем языке.",
  "language.more": "Ещё",
  "language.moreCount": "60+ языков",
  "language.switchAnytime": "Язык можно сменить в любой момент",

  // 02 Language search
  "languageSearch.placeholder": "Поиск языка",
  "languageSearch.suggested": "РЕКОМЕНДУЕМ",
  "languageSearch.all": "ВСЕ ЯЗЫКИ",
  "languageSearch.current": "{language} · текущий",
  "languageSearch.back": "Назад",

  // 03 Menu
  "menu.openUntil": "Открыто до {time}",
  "menu.closedOpensAt": "Закрыто · Откроется в {time}",
  "menu.closed": "Закрыто",
  "menu.searchPlaceholder": "Поиск блюд или ингредиентов",
  "menu.filter.all": "Все",
  "menu.filter.vegetarian": "Вегетарианское",
  "menu.filter.noPork": "Без свинины",
  "menu.filter.notSpicy": "Не острое",
  "menu.chefsPicks": "Выбор шефа",
  "menu.chefsPicksSub": "Рекомендует владелец",
  "menu.chefsPick": "Выбор шефа",
  "menu.popular": "Популярное",
  "menu.soldOut": "Нет в наличии",
  "menu.viewOrder": "Мой заказ",

  // Diet tags
  "tag.pork": "Свинина",
  "tag.beef": "Говядина",
  "tag.chicken": "Курица",
  "tag.seafood": "Морепродукты",
  "tag.vegetarian": "Вегетарианское",
  "tag.spicy": "Острое",

  // 04 Dish detail
  "dish.whatsInside": "Состав",
  "dish.spiceLevel": "Острота",
  "dish.spice.1": "Слабоострое — можно попросить сделать менее острым",
  "dish.spice.2": "Среднеострое — можно попросить сделать менее острым",
  "dish.spice.3": "Острое — можно попросить сделать менее острым",
  "dish.allergens": "Содержит: {allergens}. Если у вас аллергия, спросите персонал.",
  "dish.addToOrder": "Добавить в заказ · {price}",
  "dish.close": "Закрыть",

  // Allergens (joined into dish.allergens)
  "allergen.soy": "соя",
  "allergen.sesame": "кунжут",
  "allergen.fish": "рыбный соус",
  "allergen.peanut": "арахис",
  "allergen.crustacean": "ракообразные",
  "allergen.milk": "молоко",
  "allergen.egg": "яйца",
  "allergen.wheat": "пшеница",
  "list.and": " и ",

  // 05 Your order
  "order.title": "Ваш заказ",
  "order.notePlaceholder": "Комментарий для кухни",
  // Russian has three plural forms; "Позиций: N" reads right for every number.
  "order.itemCount.one": "{count} позиция",
  "order.itemCount.other": "Позиций: {count}",
  "order.total": "Итого",
  "order.payAtCounter": "Оплата не в приложении — оплатите на кассе.",
  "order.showToStaff": "Показать заказ официанту",
  "order.serverLanguage": "Официант увидит заказ в переводе на {language}",
  "order.empty": "Ваш заказ пуст",
  "order.backToMenu": "Вернуться в меню",

  // 06 Staff view
  "staff.showThisScreen": "Покажите этот экран официанту",
  "staff.backToOrder": "Вернуться к заказу",

  // 07 No results
  "search.noResultsTitle": "Блюда не найдены",
  "search.noResultsBody": "В этом меню нет «{query}». Попробуйте другое слово или посмотрите разделы.",
  "search.browse": "РАЗДЕЛЫ",
  "search.clear": "Очистить поиск",

  // 08 Menu unavailable
  "unavailable.title": "Меню недоступно",
  "unavailable.body": "Сейчас это меню отключено. Попросите у персонала бумажное меню.",

  // 09 Back soon
  "backSoon.title": "Скоро вернёмся",
  "backSoon.body": "Меню обновляется. Попробуйте ещё раз через несколько минут.",
  "backSoon.tryAgain": "Повторить",

  "filters.noResultsBody": "Нет блюд с такими фильтрами. Попробуйте убрать один.",

  "poweredBy": "Powered by Oaziz Menu",

  // Fits "… в переводе на {language}"
  "langName.en": "английский",
  "langName.ko": "корейский",
  "langName.uz": "узбекский",
  "langName.ru": "русский",
  "langName.zh": "китайский",

  "a11y.back": "Назад",
  "a11y.close": "Закрыть",
  "a11y.add": "Добавить: {dish}",
  "a11y.addOne": "Добавить ещё одну",
  "a11y.removeOne": "Убрать одну",
  "a11y.changeLanguage": "Сменить язык",
  "a11y.categories": "Разделы меню",
  "a11y.filters": "Фильтры",
} satisfies Messages;
