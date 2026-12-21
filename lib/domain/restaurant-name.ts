/**
 * The restaurant name rule, shared by sign-up and Restaurant info so both
 * accept the same names and give the same message. The forms also set
 * maxLength={40}; this is the check the server relies on.
 */
export const RESTAURANT_NAME_MAX = 40;

/** The owner-panel message key for a name (already trimmed), or null when it's fine. */
export function restaurantNameError(
  name: string,
): "err.restaurantNameRequired" | "err.restaurantNameTooLong" | null {
  if (!name) return "err.restaurantNameRequired";
  if (name.length > RESTAURANT_NAME_MAX) return "err.restaurantNameTooLong";
  return null;
}
