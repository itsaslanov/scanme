import type { Metadata } from "next";
import { getOwnerT } from "@/lib/i18n/owner/server";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/owner/panel-skeleton";
import { MenuEditor } from "@/components/owner/menu-editor/menu-editor";
import { getOwnerMenu, getOwnerPopularDishes, getOwnerSession } from "@/lib/data/owner";
import { getLanguage } from "@/lib/i18n/languages";
import { paths } from "@/lib/paths";

/** Title in the owner's language (the layout already reads the language cookie, so this renders per request). */
export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getOwnerT())("meta.menu")} · Oaziz Menu` };
}

/** B · Menu editor. */
export default function OwnerMenuPage() {
  // The session read streams behind this boundary, so navigating here shows the shell at once.
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const { restaurant } = await getOwnerSession();
  const [{ categories, dishes }, popular] = await Promise.all([getOwnerMenu(), getOwnerPopularDishes()]);
  return (
    <MenuEditor
      categories={categories}
      dishes={dishes}
      menuUpdatedAt={restaurant.menuUpdatedAt}
      guestUrl={paths.guest.restaurant(restaurant.slug)}
      menuLanguageName={getLanguage(restaurant.menuLanguage)?.nativeName ?? restaurant.menuLanguage}
      popularIds={popular.badgeIds}
    />
  );
}
