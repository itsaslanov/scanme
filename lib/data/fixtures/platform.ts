import type { AdminSession, PlatformSettings, User } from "@/lib/domain/types";

export const kimOwner: User = {
  id: "user_kim",
  role: "owner",
  name: "김 사장님",
  email: "kim@hanokkitchen.kr",
  passwordChangedAt: "2026-09-13T00:00:00.000Z", // "3개월 전 변경"
  twoFactorEnabled: false,
  createdAt: "2026-12-13T03:10:00.000Z",
};

export const superAdmin: User = {
  id: "user_azizbek",
  role: "admin",
  name: "Azizbek Aslanov",
  email: "azizbek@oaziz.kr",
  passwordChangedAt: "2026-12-01T00:00:00.000Z", // "Last changed 12 days ago"
  twoFactorEnabled: true,
  // Three restaurants signed up after this → "3 new".
  lastSeenRestaurantsAt: "2026-12-10T00:00:00.000Z",
  createdAt: "2026-01-01T00:00:00.000Z",
};

export const adminSessions: AdminSession[] = [
  {
    id: "sess_mac",
    userId: "user_azizbek",
    device: "laptop",
    label: "MacBook · Chrome",
    location: "Busan",
    lastActiveAt: "2026-12-13T06:00:00.000Z",
    current: true,
  },
  {
    id: "sess_iphone",
    userId: "user_azizbek",
    device: "phone",
    label: "iPhone · Safari",
    location: "Busan",
    lastActiveAt: "2026-12-13T04:00:00.000Z",
    current: false,
  },
];

export const defaultPlatformSettings: PlatformSettings = {
  openSignups: true,
  autoPublishMenus: true,
  autoTranslate: true,
  maintenanceMode: false,
};

/**
 * Stand-in for MenuEvent aggregation (super admin C · Overview, QR stats).
 * Real numbers come from MenuEvent once the database exists.
 */
export const analytics = {
  menuScans30d: 48210,
  menuScansTrend: "+22% vs last month",
  translationsMade: 17060,
  newRestaurantsThisMonth: 49,
  newDishesThisMonth: 412,
  /** Overview numbers per range switch (7 days / 30 days / All time). */
  ranges: {
    "7d": {
      newRestaurants: "+12 this week",
      newDishes: "+96 this week",
      menuScans: 11840,
      menuScansTrend: "+8% vs last week",
      translationsMade: 3920,
    },
    "30d": {
      newRestaurants: "+49 this month",
      newDishes: "+412 this month",
      menuScans: 48210,
      menuScansTrend: "+22% vs last month",
      translationsMade: 17060,
    },
    all: {
      newRestaurants: "Since launch",
      newDishes: "Since launch",
      menuScans: 131560,
      menuScansTrend: "Since launch",
      translationsMade: 52480,
    },
  },
  /** W1…W12, % of max, current week last. */
  weeklySignups: [18, 31, 24, 38, 48, 42, 56, 67, 61, 80, 74, 88],
  guestLanguages: [
    { language: "en", percent: 46 },
    { language: "zh", percent: 18 },
    { language: "ru", percent: 14 },
    { language: "uz", percent: 12 },
    { language: "ko", percent: 10 },
  ],
  /** Per restaurant id. */
  scans30d: {
    rest_hanok: 2140,
    rest_samarkand: 1382,
    rest_mapo: 0,
    rest_bbh: 3905,
    rest_tashkent: 967,
    rest_gwangjang: 0,
    rest_sinchon: 2611,
    rest_jeju: 1204,
  } as Record<string, number>,
  scansThisMonth: { rest_hanok: 1284 } as Record<string, number>,
  topLanguage: { rest_hanok: "en", rest_samarkand: "en" } as Record<string, string>,
};
