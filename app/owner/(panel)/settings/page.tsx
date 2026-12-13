import type { Metadata } from "next";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/owner/panel-skeleton";
import { SettingsScreen } from "@/components/owner/settings/settings-screen";
import { getOwnerSession } from "@/lib/data/owner";

export const metadata: Metadata = { title: "설정 · Oaziz Menu" };

/** E · Settings. */
export default function OwnerSettingsPage() {
  // The session read streams behind this boundary, so navigating here shows the shell at once.
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const { user, restaurant } = await getOwnerSession();
  return (
    <SettingsScreen
      userName={user.name}
      email={user.email}
      passwordChangedAt={user.passwordChangedAt}
      display={restaurant.display}
      weeklyReport={restaurant.weeklyReport}
    />
  );
}
