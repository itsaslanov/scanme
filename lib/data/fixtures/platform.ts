import type { PlatformSettings, User } from "@/lib/domain/types";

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
  createdAt: "2026-01-01T00:00:00.000Z",
};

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
