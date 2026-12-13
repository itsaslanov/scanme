import type { Metadata } from "next";
import { SettingsScreen } from "@/components/owner/settings/settings-screen";
import { getOwnerSession } from "@/lib/data/owner";

export const metadata: Metadata = { title: "설정 · Oaziz Menu" };

/** E · Settings. */
export default async function OwnerSettingsPage() {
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
