/**
 * Cache tags. Every cached read tags itself; every mutation calls updateTag
 * on what it changed.
 *
 * - restaurant:<id>  one restaurant's info, menu and settings (guest + owner)
 * - restaurants      anything listing restaurants (admin lists, counts)
 * - platform         platform settings (maintenance mode, sign-ups…)
 * - admin            admin accounts, sessions, invites, "new" badge
 */
export const tags = {
  restaurant: (id: string) => `restaurant:${id}`,
  restaurants: "restaurants",
  platform: "platform",
  admin: "admin",
} as const;
