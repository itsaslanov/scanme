import type {
  Category,
  CategoryTranslation,
  Dish,
  DishTranslation,
  Restaurant,
  User,
} from "@/lib/domain/types";
import { DEFAULT_DISPLAY, STANDARD_HOURS } from "./shared";

/**
 * The other restaurants from the super-admin mocks (D · Restaurants).
 * Their menus are generated filler so dish counts match the mocks; only
 * Hanok Kitchen has a hand-written menu.
 */

interface Seed {
  key: string;
  slug: string;
  name: string;
  latinName: string;
  area: string;
  latinArea: string;
  cuisine: string;
  owner: { name: string; email: string };
  dishes: number;
  status?: "suspended";
  createdAt: string;
}

const SEEDS: Seed[] = [
  {
    key: "samarkand",
    slug: "samarkand-plov",
    name: "사마르칸트",
    latinName: "Samarkand Plov",
    area: "서울 이태원",
    latinArea: "Itaewon, Seoul",
    cuisine: "우즈베키스탄 요리",
    owner: { name: "Aziz Karimov", email: "aziz@samarkand.kr" },
    dishes: 11,
    createdAt: "2026-12-12T09:30:00.000Z",
  },
  {
    key: "mapo",
    slug: "mapo-noodle-bar",
    name: "마포 국수",
    latinName: "Mapo Noodle Bar",
    area: "서울 마포",
    latinArea: "Mapo, Seoul",
    cuisine: "국수",
    owner: { name: "이 사장님", email: "lee.mapo@gmail.com" },
    dishes: 0,
    createdAt: "2026-12-11T06:00:00.000Z",
  },
  {
    key: "bbh",
    slug: "busan-bulgogi-house",
    name: "부산 불고기",
    latinName: "Busan Bulgogi House",
    area: "부산 해운대",
    latinArea: "Haeundae, Busan",
    cuisine: "불고기",
    owner: { name: "박 사장님", email: "owner@bbh.kr" },
    dishes: 31,
    createdAt: "2026-11-02T04:00:00.000Z",
  },
  {
    key: "tashkent",
    slug: "tashkent-cafe",
    name: "타슈켄트",
    latinName: "Tashkent Café",
    area: "서울 동대문",
    latinArea: "Dongdaemun, Seoul",
    cuisine: "중앙아시아 요리",
    owner: { name: "Dilnoza Yusupova", email: "tashkentcafe@naver.com" },
    dishes: 18,
    createdAt: "2026-10-21T04:00:00.000Z",
  },
  {
    key: "gwangjang",
    slug: "gwangjang-jeon",
    name: "광장 전",
    latinName: "Gwangjang Jeon",
    area: "서울 종로",
    latinArea: "Jongno, Seoul",
    cuisine: "전",
    owner: { name: "정 사장님", email: "jeon.gj@daum.net" },
    dishes: 9,
    status: "suspended",
    createdAt: "2026-09-15T04:00:00.000Z",
  },
  {
    key: "sinchon",
    slug: "sinchon-hotpot",
    name: "신촌 훠궈",
    latinName: "Sinchon Hotpot",
    area: "서울 신촌",
    latinArea: "Sinchon, Seoul",
    cuisine: "훠궈",
    owner: { name: "최 사장님", email: "hotpot.sc@gmail.com" },
    dishes: 27,
    createdAt: "2026-08-30T04:00:00.000Z",
  },
  {
    key: "jeju",
    slug: "jeju-black-pork",
    name: "제주 흑돼지",
    latinName: "Jeju Black Pork",
    area: "제주",
    latinArea: "Jeju",
    cuisine: "흑돼지 구이",
    owner: { name: "고 사장님", email: "jbp@jeju.kr" },
    dishes: 14,
    createdAt: "2026-07-12T04:00:00.000Z",
  },
];

export const otherRestaurants: Restaurant[] = SEEDS.map((s) => ({
  id: `rest_${s.key}`,
  slug: s.slug,
  name: s.name,
  latinName: s.latinName,
  menuLanguage: "ko",
  status: s.status ?? "active",
  cuisine: s.cuisine,
  phone: "02-000-0000",
  address: s.area,
  areaLabel: s.area,
  latinAreaLabel: s.latinArea,
  logoUrl: null,
  coverUrl: null,
  hours: STANDARD_HOURS,
  breakTime: null,
  display: DEFAULT_DISPLAY,
  weeklyReport: true,
  ownerId: `user_${s.key}`,
  createdAt: s.createdAt,
  menuUpdatedAt: s.createdAt,
}));

export const otherOwners: User[] = SEEDS.map((s) => ({
  id: `user_${s.key}`,
  role: "owner",
  name: s.owner.name,
  email: s.owner.email,
  passwordChangedAt: s.createdAt,
  twoFactorEnabled: false,
  createdAt: s.createdAt,
}));

export const otherCategories: Category[] = SEEDS.filter((s) => s.dishes > 0).map((s) => ({
  id: `cat_${s.key}_main`,
  restaurantId: `rest_${s.key}`,
  name: "메뉴",
  sortOrder: 0,
}));

export const otherCategoryTranslations: CategoryTranslation[] = otherCategories.map((c) => ({
  categoryId: c.id,
  language: "en",
  name: "Menu",
}));

export const otherDishes: Dish[] = SEEDS.flatMap((s) =>
  Array.from({ length: s.dishes }, (_, i) => ({
    id: `dish_${s.key}_${i + 1}`,
    categoryId: `cat_${s.key}_main`,
    name: `메뉴 ${i + 1}`,
    description: "",
    price: 8000 + (i % 6) * 1000,
    photoUrl: null,
    isSignature: i === 0,
    isAvailable: true,
    spiceLevel: 0 as const,
    dietTags: [],
    allergens: [],
    ingredients: [],
    sortOrder: i,
  })),
);

export const otherDishTranslations: DishTranslation[] = otherDishes.map((d, i) => ({
  dishId: d.id,
  language: "en",
  name: `Dish ${(i % 40) + 1}`,
  gloss: "",
  description: "",
  ingredients: [],
}));
