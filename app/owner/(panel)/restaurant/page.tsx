import type { Metadata } from "next";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/owner/panel-skeleton";
import { RestaurantForm } from "@/components/owner/restaurant/restaurant-form";
import { getOwnerSession } from "@/lib/data/owner";

export const metadata: Metadata = { title: "매장 정보 · Oaziz Menu" };

/** D · Restaurant info. */
export default function OwnerRestaurantPage() {
  // The session read streams behind this boundary, so navigating here shows the shell at once.
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const { restaurant } = await getOwnerSession();
  return <RestaurantForm restaurant={restaurant} />;
}
