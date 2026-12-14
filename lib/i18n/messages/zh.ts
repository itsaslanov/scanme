import type { Messages } from "./en";

/** Guest UI in Simplified Chinese. Same keys as en.ts. */
export const zh = {
  // 01 Language
  "language.greeting": "Welcome · 환영합니다 · Xush kelibsiz",
  "language.title": "选择语言",
  "language.subtitle": "我们会用您的语言显示菜单、价格和食材。",
  "language.more": "更多",
  "language.moreCount": "60 多种语言",
  "language.switchAnytime": "随时可以切换语言",

  // 02 Language search
  "languageSearch.placeholder": "搜索语言",
  "languageSearch.suggested": "推荐",
  "languageSearch.all": "全部语言",
  "languageSearch.current": "{language} · 当前",
  "languageSearch.back": "返回",

  // 03 Menu
  "menu.openUntil": "营业至 {time}",
  "menu.closedOpensAt": "已打烊 · {time} 开始营业",
  "menu.closed": "已打烊",
  "menu.searchPlaceholder": "搜索菜品或食材",
  "menu.filter.all": "全部",
  "menu.filter.vegetarian": "素食",
  "menu.filter.noPork": "不含猪肉",
  "menu.filter.notSpicy": "不辣",
  "menu.chefsPicks": "店长推荐",
  "menu.chefsPicksSub": "老板亲自推荐",
  "menu.chefsPick": "推荐",
  "menu.popular": "人气",
  "menu.soldOut": "已售罄",
  "menu.viewOrder": "查看订单",

  // Diet tags
  "tag.pork": "猪肉",
  "tag.beef": "牛肉",
  "tag.chicken": "鸡肉",
  "tag.seafood": "海鲜",
  "tag.vegetarian": "素食",
  "tag.spicy": "辣",

  // 04 Dish detail
  "dish.whatsInside": "食材",
  "dish.spiceLevel": "辣度",
  "dish.spice.1": "微辣 — 可以要求少放辣",
  "dish.spice.2": "中辣 — 可以要求少放辣",
  "dish.spice.3": "特辣 — 可以要求少放辣",
  "dish.allergens": "含有{allergens}。如有过敏，请告知服务员。",
  "dish.addToOrder": "加入订单 · {price}",
  "dish.close": "关闭",

  // Allergens (joined into dish.allergens)
  "allergen.soy": "大豆",
  "allergen.sesame": "芝麻",
  "allergen.fish": "鱼露",
  "allergen.peanut": "花生",
  "allergen.crustacean": "甲壳类",
  "allergen.milk": "牛奶",
  "allergen.egg": "鸡蛋",
  "allergen.wheat": "小麦",
  "list.and": "和",

  // 05 Your order
  "order.title": "我的订单",
  "order.notePlaceholder": "给厨房留言",
  "order.itemCount.one": "{count} 件",
  "order.itemCount.other": "{count} 件",
  "order.total": "合计",
  "order.payAtCounter": "无需在应用内付款 — 请到柜台结账。",
  "order.showToStaff": "向服务员出示订单",
  "order.serverLanguage": "服务员将看到{language}版本",
  "order.empty": "订单是空的",
  "order.backToMenu": "返回菜单",

  // 06 Staff view
  "staff.showThisScreen": "请将此页面出示给服务员",
  "staff.backToOrder": "返回我的订单",

  // 07 No results
  "search.noResultsTitle": "未找到菜品",
  "search.noResultsBody": "此菜单中没有“{query}”。请换个词试试，或浏览分类。",
  "search.browse": "浏览分类",
  "search.clear": "清除搜索",

  // 08 Menu unavailable
  "unavailable.title": "菜单暂不可用",
  "unavailable.body": "此菜单目前已关闭。请向服务员索取纸质菜单。",

  // 09 Back soon
  "backSoon.title": "马上回来",
  "backSoon.body": "菜单正在更新，请几分钟后再试。",
  "backSoon.tryAgain": "重试",

  "filters.noResultsBody": "没有符合这些筛选条件的菜品。请去掉一个试试。",

  "poweredBy": "Powered by Oaziz Menu",

  // Fits "服务员将看到{language}版本"
  "langName.en": "英语",
  "langName.ko": "韩语",
  "langName.uz": "乌兹别克语",
  "langName.ru": "俄语",
  "langName.zh": "中文",

  "a11y.back": "返回",
  "a11y.close": "关闭",
  "a11y.add": "添加{dish}",
  "a11y.addOne": "加一份",
  "a11y.removeOne": "减一份",
  "a11y.changeLanguage": "切换语言",
  "a11y.categories": "菜单分类",
  "a11y.filters": "筛选",
} satisfies Messages;
