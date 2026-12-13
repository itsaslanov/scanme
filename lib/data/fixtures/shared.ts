import type { DayHours, MenuDisplaySettings } from "@/lib/domain/types";

/** Hours from owner panel D · Restaurant info (Sunday closed). */
export const STANDARD_HOURS: DayHours[] = [
  { day: "mon", isOpen: true, opens: "11:00", closes: "22:00" },
  { day: "tue", isOpen: true, opens: "11:00", closes: "22:00" },
  { day: "wed", isOpen: true, opens: "11:00", closes: "22:00" },
  { day: "thu", isOpen: true, opens: "11:00", closes: "22:00" },
  { day: "fri", isOpen: true, opens: "11:00", closes: "23:00" },
  { day: "sat", isOpen: true, opens: "12:00", closes: "23:00" },
  { day: "sun", isOpen: false, opens: "11:00", closes: "22:00" },
];

/** Owner Settings defaults: everything on, sold-out dishes hidden. */
export const DEFAULT_DISPLAY: MenuDisplaySettings = {
  showPhotos: true,
  showDietTags: true,
  showAllergens: true,
  showSpiceLevel: true,
  showSoldOut: false,
};
