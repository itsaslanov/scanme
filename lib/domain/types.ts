/**
 * Domain types. These mirror the planned Prisma model (docs/design/README.md →
 * "Planned data model") and will be replaced by, or checked against, Prisma's
 * generated types once the database lands.
 *
 * Text fields on Restaurant / Category / Dish are always in the restaurant's
 * menu language. Translations live in the *Translation types next to them.
 */

/** BCP-47-style code: "en", "ko", "uz", "ru", "zh", "ja", … */
export type LanguageCode = string;

/** ISO date-time string. Kept as a string so it survives `use cache` serialization. */
export type ISODateTime = string;

// ── Enums ────────────────────────────────────────────────────────────────

export const RESTAURANT_STATUSES = ["active", "suspended"] as const;
export type RestaurantStatus = (typeof RESTAURANT_STATUSES)[number];

export const USER_ROLES = ["owner", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

/** 0 None · 1 Mild · 2 Medium · 3 Hot */
export type SpiceLevel = 0 | 1 | 2 | 3;

/** Owner panel "재료 · 식단" options. */
export const DIET_TAGS = ["pork", "beef", "chicken", "seafood", "vegetarian"] as const;
export type DietTag = (typeof DIET_TAGS)[number];

/** Owner panel "알레르기 유발 성분" options. */
export const ALLERGENS = [
  "soy",
  "sesame",
  "fish",
  "peanut",
  "crustacean",
  "milk",
  "egg",
  "wheat",
] as const;
export type Allergen = (typeof ALLERGENS)[number];

export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export const MENU_EVENT_TYPES = ["scan", "view", "add", "shown"] as const;
export type MenuEventType = (typeof MENU_EVENT_TYPES)[number];

// ── Restaurant ───────────────────────────────────────────────────────────

/** "HH:mm", 24-hour, restaurant local time (Asia/Seoul). */
export type TimeOfDay = string;

export interface DayHours {
  day: Weekday;
  isOpen: boolean;
  opens: TimeOfDay;
  closes: TimeOfDay;
}

/** Owner Settings → "메뉴 표시". Controls what guests see. */
export interface MenuDisplaySettings {
  showPhotos: boolean;
  showDietTags: boolean;
  showAllergens: boolean;
  showSpiceLevel: boolean;
  /** true = show sold-out dishes faded; false = hide them. */
  showSoldOut: boolean;
}

export interface Restaurant {
  id: string;
  /** Set once at sign-up, never changed: it is printed on QR codes. */
  slug: string;
  /** In the menu language, e.g. "맥부리또 전포점". */
  name: string;
  /** Romanized / English name, e.g. "Mac Burrito Jeonpo Branch". Used on table cards and for guests. */
  latinName: string;
  menuLanguage: LanguageCode;
  status: RestaurantStatus;
  cuisine: string;
  phone: string;
  address: string;
  /** Short area in the menu language, e.g. "부산 황령". */
  areaLabel: string;
  /** Short area for guests, e.g. "Busan Hwangnyeong". */
  latinAreaLabel: string;
  logoUrl: string | null;
  coverUrl: string | null;
  hours: DayHours[];
  /** Daily break when the kitchen is closed, e.g. 15:00–17:00. Not in the spec's model (owner D has the link). */
  breakTime: { start: TimeOfDay; end: TimeOfDay } | null;
  display: MenuDisplaySettings;
  weeklyReport: boolean;
  ownerId: string;
  createdAt: ISODateTime;
  /** Last change to the menu, for "2분 전 저장됨". */
  menuUpdatedAt: ISODateTime;
}

// ── Menu ─────────────────────────────────────────────────────────────────

export interface Category {
  id: string;
  restaurantId: string;
  name: string;
  sortOrder: number;
}

/** Not in the spec's model, but guests see category names ("추천 메뉴" → "Recommended Menu"). */
export interface CategoryTranslation {
  categoryId: string;
  language: LanguageCode;
  name: string;
}

export interface Dish {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  /** Korean won, integer. */
  price: number;
  photoUrl: string | null;
  /** "Chef's pick" / 대표 메뉴. */
  isSignature: boolean;
  /** false = sold out (품절). */
  isAvailable: boolean;
  spiceLevel: SpiceLevel;
  dietTags: DietTag[];
  allergens: Allergen[];
  /**
   * Not in the spec's model: the guest dish detail shows "What's inside" chips
   * and guest search covers ingredients. The owner editor has no field for it yet.
   */
  ingredients: string[];
  sortOrder: number;
}

export interface DishTranslation {
  dishId: string;
  language: LanguageCode;
  name: string;
  /** Short gloss under the name on the guest card, e.g. "Grilled pork belly". */
  gloss: string;
  description: string;
  ingredients: string[];
}

// ── Users & platform ─────────────────────────────────────────────────────

export interface User {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  passwordChangedAt: ISODateTime;
  /** Admins only. */
  twoFactorEnabled: boolean;
  /** Admins only: last visit to Restaurants; newer sign-ups count as "new". */
  lastSeenRestaurantsAt?: ISODateTime;
  createdAt: ISODateTime;
}

/** A signed-in admin device (super admin Settings → Active sessions). */
export interface AdminSession {
  id: string;
  userId: string;
  device: "laptop" | "phone";
  /** "MacBook · Chrome" */
  label: string;
  /** "Busan" */
  location: string;
  lastActiveAt: ISODateTime;
  current: boolean;
}

/** Pending invite to the admin team. Not in Figma beyond the "Invite admin" button. */
export interface AdminInvite {
  email: string;
  invitedAt: ISODateTime;
}

export interface MenuEvent {
  id: string;
  restaurantId: string;
  dishId: string | null;
  type: MenuEventType;
  language: LanguageCode;
  createdAt: ISODateTime;
}

/** Super admin Settings → "Platform" + "Maintenance mode". */
export interface PlatformSettings {
  openSignups: boolean;
  autoPublishMenus: boolean;
  autoTranslate: boolean;
  maintenanceMode: boolean;
}
