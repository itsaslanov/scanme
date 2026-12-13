import type {
  Allergen,
  Category,
  CategoryTranslation,
  DietTag,
  Dish,
  DishTranslation,
  Restaurant,
  SpiceLevel,
} from "@/lib/domain/types";
import { STANDARD_HOURS } from "./shared";

/**
 * Hanok Kitchen (한옥 키친): the sample restaurant used in every mock.
 * 24 dishes · 4 categories · 2 signature dishes, as in the owner menu editor.
 * Dishes from the mocks keep their exact copy; the rest are filled in.
 */

export const HANOK_ID = "rest_hanok";

export const hanokRestaurant: Restaurant = {
  id: HANOK_ID,
  slug: "hanok-kitchen",
  name: "한옥 키친",
  latinName: "Hanok Kitchen",
  menuLanguage: "ko",
  status: "active",
  cuisine: "한식 구이 · 찌개",
  phone: "051-123-4567",
  address: "부산 부산진구 서면로 12, 2층",
  areaLabel: "부산 서면",
  latinAreaLabel: "Seomyeon, Busan",
  logoUrl: null,
  coverUrl: "/photo/sam.png",
  hours: STANDARD_HOURS,
  breakTime: null,
  display: {
    showPhotos: true,
    showDietTags: true,
    showAllergens: true,
    showSpiceLevel: true,
    showSoldOut: false,
  },
  weeklyReport: true,
  ownerId: "user_kim",
  createdAt: "2026-12-13T03:10:00.000Z",
  menuUpdatedAt: "2026-12-13T03:10:00.000Z",
};

const CATEGORY_DATA = [
  { id: "cat_hanok_bbq", name: "구이", en: "BBQ" },
  { id: "cat_hanok_stew", name: "찌개", en: "Stews" },
  { id: "cat_hanok_rice", name: "밥 · 면", en: "Rice & Noodles" },
  { id: "cat_hanok_drink", name: "음료", en: "Drinks" },
] as const;

export const hanokCategories: Category[] = CATEGORY_DATA.map((c, i) => ({
  id: c.id,
  restaurantId: HANOK_ID,
  name: c.name,
  sortOrder: i,
}));

export const hanokCategoryTranslations: CategoryTranslation[] = CATEGORY_DATA.map(
  (c) => ({ categoryId: c.id, language: "en", name: c.en }),
);

type CategoryKey = "bbq" | "stew" | "rice" | "drink";

interface DishSeed {
  key: string;
  cat: CategoryKey;
  ko: { name: string; description: string };
  en: { name: string; gloss: string; description: string };
  price: number;
  /** [Korean, English] pairs. Diet-tag ingredients (pork, beef…) are not listed here. */
  ingredients?: [string, string][];
  diet?: DietTag[];
  allergens?: Allergen[];
  spice?: SpiceLevel;
  signature?: boolean;
  soldOut?: boolean;
}

const SEEDS: DishSeed[] = [
  // ── 구이 / BBQ (8)
  {
    key: "samgyeopsal",
    cat: "bbq",
    ko: { name: "삼겹살", description: "두툼하게 썬 국내산 삼겹살. 쌈 채소와 쌈장 포함." },
    en: {
      name: "Samgyeopsal",
      gloss: "Grilled pork belly",
      description: "Thick-cut Korean pork belly grilled at the table. Served with lettuce wraps and ssamjang.",
    },
    price: 16000,
    ingredients: [["상추", "Lettuce"], ["마늘", "Garlic"], ["쌈장", "Ssamjang"]],
    diet: ["pork"],
    allergens: ["soy", "sesame"],
    signature: true,
  },
  {
    key: "moksal",
    cat: "bbq",
    ko: { name: "목살", description: "부드러운 돼지 목살 구이." },
    en: { name: "Moksal", gloss: "Grilled pork neck", description: "Tender grilled pork neck." },
    price: 16000,
    ingredients: [["상추", "Lettuce"], ["마늘", "Garlic"]],
    diet: ["pork"],
    allergens: ["soy"],
  },
  {
    key: "hangjeongsal",
    cat: "bbq",
    ko: { name: "항정살", description: "쫄깃한 식감의 돼지 항정살." },
    en: { name: "Hangjeongsal", gloss: "Grilled pork jowl", description: "Chewy, juicy grilled pork jowl." },
    price: 17000,
    ingredients: [["소금", "Salt"], ["마늘", "Garlic"]],
    diet: ["pork"],
  },
  {
    key: "yangnyeom-galbi",
    cat: "bbq",
    ko: { name: "양념갈비", description: "달콤한 간장 양념에 재운 돼지갈비." },
    en: { name: "Yangnyeom Galbi", gloss: "Marinated pork ribs", description: "Pork ribs marinated in sweet soy sauce." },
    price: 22000,
    ingredients: [["간장", "Soy sauce"], ["배", "Pear"], ["마늘", "Garlic"]],
    diet: ["pork"],
    allergens: ["soy", "sesame"],
  },
  {
    key: "bulgogi",
    cat: "bbq",
    ko: { name: "소불고기", description: "양념한 소고기와 양파를 함께 구운 불고기." },
    en: { name: "Bulgogi", gloss: "Marinated beef", description: "Thin slices of marinated beef grilled with onion." },
    price: 18000,
    ingredients: [["양파", "Onion"], ["간장", "Soy sauce"], ["대파", "Green onion"]],
    diet: ["beef"],
    allergens: ["soy", "sesame"],
  },
  {
    key: "la-galbi",
    cat: "bbq",
    ko: { name: "LA갈비", description: "얇게 썬 소갈비를 양념해 구웠습니다." },
    en: { name: "LA Galbi", gloss: "Grilled beef short ribs", description: "Cross-cut beef short ribs in a sweet soy marinade." },
    price: 24000,
    ingredients: [["간장", "Soy sauce"], ["배", "Pear"]],
    diet: ["beef"],
    allergens: ["soy", "sesame"],
  },
  {
    key: "dakgalbi",
    cat: "bbq",
    ko: { name: "닭갈비", description: "매콤한 고추장 양념 닭갈비. 양배추와 떡 포함." },
    en: { name: "Dakgalbi", gloss: "Spicy stir-fried chicken", description: "Chicken stir-fried in spicy gochujang with cabbage and rice cakes." },
    price: 14000,
    ingredients: [["양배추", "Cabbage"], ["떡", "Rice cake"], ["고추장", "Gochujang"]],
    diet: ["chicken"],
    allergens: ["soy", "wheat"],
    spice: 2,
    soldOut: true,
  },
  {
    key: "godeungeo",
    cat: "bbq",
    ko: { name: "고등어구이", description: "노릇하게 구운 고등어 한 마리." },
    en: { name: "Godeungeo-gui", gloss: "Grilled mackerel", description: "A whole mackerel grilled until golden." },
    price: 13000,
    ingredients: [["고등어", "Mackerel"], ["소금", "Salt"]],
    diet: ["seafood"],
    allergens: ["fish"],
  },

  // ── 찌개 / Stews (7)
  {
    key: "kimchi-jjigae",
    cat: "stew",
    ko: { name: "김치찌개", description: "묵은지와 돼지고기, 두부, 대파를 넣고 푹 끓인 찌개. 공깃밥 포함." },
    en: {
      name: "Kimchi Jjigae",
      gloss: "Kimchi stew",
      description: "Slow-simmered aged kimchi stew with pork belly, soft tofu and green onion. Served with rice.",
    },
    price: 9000,
    ingredients: [["김치", "Kimchi"], ["두부", "Tofu"], ["대파", "Green onion"], ["밥", "Rice"]],
    diet: ["pork"],
    allergens: ["soy", "sesame", "fish"],
    spice: 2,
    signature: true,
  },
  {
    key: "doenjang-jjigae",
    cat: "stew",
    ko: { name: "된장찌개", description: "구수한 된장에 두부와 애호박을 넣은 찌개. 공깃밥 포함." },
    en: { name: "Doenjang Jjigae", gloss: "Soybean paste stew", description: "Hearty soybean paste stew with tofu and zucchini. Served with rice." },
    price: 8000,
    ingredients: [["된장", "Soybean paste"], ["두부", "Tofu"], ["애호박", "Zucchini"], ["밥", "Rice"]],
    diet: ["seafood"],
    allergens: ["soy", "fish"],
    spice: 1,
  },
  {
    key: "sundubu",
    cat: "stew",
    ko: { name: "순두부찌개", description: "부드러운 순두부와 해물을 넣은 얼큰한 찌개." },
    en: { name: "Sundubu Jjigae", gloss: "Soft tofu stew", description: "Spicy soft tofu stew with seafood and egg." },
    price: 9000,
    ingredients: [["순두부", "Soft tofu"], ["달걀", "Egg"], ["바지락", "Clams"]],
    diet: ["seafood"],
    allergens: ["soy", "egg", "crustacean"],
    spice: 2,
  },
  {
    key: "budae-jjigae",
    cat: "stew",
    ko: { name: "부대찌개", description: "햄, 소시지, 라면사리를 넣은 부대찌개." },
    en: { name: "Budae Jjigae", gloss: "Army stew", description: "Spicy stew with ham, sausage, beans and ramen noodles." },
    price: 11000,
    ingredients: [["햄", "Ham"], ["소시지", "Sausage"], ["라면", "Ramen"], ["치즈", "Cheese"]],
    diet: ["pork"],
    allergens: ["soy", "wheat", "milk"],
    spice: 1,
  },
  {
    key: "galbitang",
    cat: "stew",
    ko: { name: "갈비탕", description: "소갈비를 오래 끓인 맑은 탕." },
    en: { name: "Galbitang", gloss: "Beef short rib soup", description: "Clear soup of slow-boiled beef short ribs with glass noodles." },
    price: 13000,
    ingredients: [["당면", "Glass noodles"], ["무", "Radish"], ["대파", "Green onion"]],
    diet: ["beef"],
    allergens: ["soy"],
  },
  {
    key: "cheonggukjang",
    cat: "stew",
    ko: { name: "청국장", description: "진한 향의 청국장찌개." },
    en: { name: "Cheonggukjang", gloss: "Fermented soybean stew", description: "Strong, rich fermented soybean stew with tofu." },
    price: 9000,
    ingredients: [["청국장", "Fermented soybeans"], ["두부", "Tofu"], ["김치", "Kimchi"]],
    diet: ["vegetarian"],
    allergens: ["soy"],
  },
  {
    key: "gamjatang",
    cat: "stew",
    ko: { name: "감자탕", description: "돼지 등뼈와 감자를 넣고 끓인 탕." },
    en: { name: "Gamjatang", gloss: "Pork bone soup", description: "Pork spine and potato soup with perilla seeds." },
    price: 12000,
    ingredients: [["감자", "Potato"], ["들깨", "Perilla seeds"], ["시래기", "Dried greens"]],
    diet: ["pork"],
    allergens: ["soy", "sesame"],
    spice: 1,
  },

  // ── 밥 · 면 / Rice & Noodles (6)
  {
    key: "bibimbap",
    cat: "rice",
    ko: { name: "비빔밥", description: "제철 나물과 달걀, 고추장을 올린 비빔밥." },
    en: { name: "Bibimbap", gloss: "Mixed rice bowl", description: "Rice topped with seasonal vegetables, a fried egg and gochujang." },
    price: 10000,
    ingredients: [["밥", "Rice"], ["나물", "Vegetables"], ["달걀", "Egg"], ["고추장", "Gochujang"]],
    diet: ["vegetarian"],
    allergens: ["soy", "sesame", "egg"],
    spice: 1,
  },
  {
    key: "dolsot-bibimbap",
    cat: "rice",
    ko: { name: "돌솥비빔밥", description: "뜨거운 돌솥에 담아 누룽지까지 즐기는 비빔밥." },
    en: { name: "Dolsot Bibimbap", gloss: "Stone pot rice bowl", description: "Bibimbap in a sizzling stone pot with a crispy rice crust." },
    price: 11000,
    ingredients: [["밥", "Rice"], ["나물", "Vegetables"], ["달걀", "Egg"]],
    diet: ["vegetarian"],
    allergens: ["soy", "sesame", "egg"],
    spice: 1,
  },
  {
    key: "kimchi-bokkeumbap",
    cat: "rice",
    ko: { name: "김치볶음밥", description: "김치와 돼지고기를 볶아 달걀을 올린 볶음밥." },
    en: { name: "Kimchi Bokkeumbap", gloss: "Kimchi fried rice", description: "Fried rice with kimchi and pork, topped with a fried egg." },
    price: 9000,
    ingredients: [["밥", "Rice"], ["김치", "Kimchi"], ["달걀", "Egg"]],
    diet: ["pork"],
    allergens: ["soy", "egg"],
    spice: 1,
  },
  {
    key: "mul-naengmyeon",
    cat: "rice",
    ko: { name: "물냉면", description: "시원한 육수에 메밀면을 말았습니다." },
    en: { name: "Mul Naengmyeon", gloss: "Cold buckwheat noodles", description: "Buckwheat noodles in an icy beef broth with pear and egg." },
    price: 10000,
    ingredients: [["메밀면", "Buckwheat noodles"], ["배", "Pear"], ["달걀", "Egg"], ["오이", "Cucumber"]],
    diet: ["beef"],
    allergens: ["wheat", "egg"],
  },
  {
    key: "bibim-naengmyeon",
    cat: "rice",
    ko: { name: "비빔냉면", description: "매콤달콤한 양념에 비빈 냉면." },
    en: { name: "Bibim Naengmyeon", gloss: "Spicy cold noodles", description: "Cold buckwheat noodles tossed in a sweet and spicy sauce." },
    price: 10000,
    ingredients: [["메밀면", "Buckwheat noodles"], ["오이", "Cucumber"], ["달걀", "Egg"]],
    diet: ["beef"],
    allergens: ["wheat", "egg", "sesame"],
    spice: 2,
  },
  {
    key: "janchi-guksu",
    cat: "rice",
    ko: { name: "잔치국수", description: "멸치 육수에 소면을 말은 따뜻한 국수." },
    en: { name: "Janchi Guksu", gloss: "Warm noodle soup", description: "Thin wheat noodles in a light anchovy broth." },
    price: 8000,
    ingredients: [["소면", "Wheat noodles"], ["애호박", "Zucchini"], ["김", "Seaweed"]],
    diet: ["seafood"],
    allergens: ["wheat", "fish"],
  },

  // ── 음료 / Drinks (3)
  {
    key: "soju",
    cat: "drink",
    ko: { name: "소주", description: "360ml" },
    en: { name: "Soju", gloss: "Korean spirit", description: "360 ml bottle." },
    price: 5000,
  },
  {
    key: "beer",
    cat: "drink",
    ko: { name: "맥주", description: "500ml" },
    en: { name: "Beer", gloss: "Korean lager", description: "500 ml bottle." },
    price: 5000,
    allergens: ["wheat"],
  },
  {
    key: "sikhye",
    cat: "drink",
    ko: { name: "식혜", description: "달콤한 전통 쌀 음료." },
    en: { name: "Sikhye", gloss: "Sweet rice drink", description: "Traditional sweet rice drink, served cold." },
    price: 3000,
  },
];

const CAT_ID: Record<CategoryKey, string> = {
  bbq: "cat_hanok_bbq",
  stew: "cat_hanok_stew",
  rice: "cat_hanok_rice",
  drink: "cat_hanok_drink",
};

const PHOTO: Record<string, string> = {
  samgyeopsal: "sam",
  "kimchi-jjigae": "kim",
  bibimbap: "bib",
  dakgalbi: "dak",
};

const sortCounter: Partial<Record<CategoryKey, number>> = {};

export const hanokDishes: Dish[] = SEEDS.map((s) => ({
  id: `dish_hanok_${s.key}`,
  categoryId: CAT_ID[s.cat],
  name: s.ko.name,
  description: s.ko.description,
  price: s.price,
  // Real photos come from owner uploads; the four mock photos live in public/photo/.
  photoUrl: PHOTO[s.key] ? `/photo/${PHOTO[s.key]}.png` : null,
  isSignature: s.signature ?? false,
  isAvailable: !s.soldOut,
  spiceLevel: s.spice ?? 0,
  dietTags: s.diet ?? [],
  allergens: s.allergens ?? [],
  ingredients: (s.ingredients ?? []).map(([ko]) => ko),
  sortOrder: (sortCounter[s.cat] = (sortCounter[s.cat] ?? -1) + 1),
}));

export const hanokDishTranslations: DishTranslation[] = SEEDS.map((s) => ({
  dishId: `dish_hanok_${s.key}`,
  language: "en",
  name: s.en.name,
  gloss: s.en.gloss,
  description: s.en.description,
  ingredients: (s.ingredients ?? []).map(([, en]) => en),
}));
