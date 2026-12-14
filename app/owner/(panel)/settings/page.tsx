import type { Metadata } from "next";
import { getOwnerT } from "@/lib/i18n/owner/server";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/owner/panel-skeleton";
import { SettingsScreen } from "@/components/owner/settings/settings-screen";
import { getOwnerSession } from "@/lib/data/owner";

/** Title in the owner's language (the layout already reads the language cookie, so this renders per request). */
export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getOwnerT())("meta.settings")} · Oaziz Menu` };
}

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
