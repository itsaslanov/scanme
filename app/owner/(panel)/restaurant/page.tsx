import type { Metadata } from "next";
import { getOwnerT } from "@/lib/i18n/owner/server";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/owner/panel-skeleton";
import { RestaurantForm } from "@/components/owner/restaurant/restaurant-form";
import { getOwnerSession } from "@/lib/data/owner";

/** Title in the owner's language (the layout already reads the language cookie, so this renders per request). */
export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getOwnerT())("meta.restaurant")} · Oaziz Menu` };
}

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
