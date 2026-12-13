import type { Metadata } from "next";
import { RestaurantForm } from "@/components/owner/restaurant/restaurant-form";
import { getOwnerSession } from "@/lib/data/owner";

export const metadata: Metadata = { title: "매장 정보 · Oaziz Menu" };

/** D · Restaurant info. */
export default async function OwnerRestaurantPage() {
  const { restaurant } = await getOwnerSession();
  return <RestaurantForm restaurant={restaurant} />;
}
