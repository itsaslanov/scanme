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
  // 2-step is turned on from Settings (it needs a real authenticator app).
  twoFactorEnabled: false,
  // Three restaurants signed up after this → "3 new".
  lastSeenRestaurantsAt: "2026-12-10T00:00:00.000Z",
  createdAt: "2026-01-01T00:00:00.000Z",
};

export const defaultPlatformSettings: PlatformSettings = {
  openSignups: true,
  autoPublishMenus: true,
  autoTranslate: true,
  maintenanceMode: false,
};
