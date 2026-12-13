import type { Metadata } from "next";
import { MenuEditor } from "@/components/owner/menu-editor/menu-editor";
import { getOwnerMenu, getOwnerSession } from "@/lib/data/owner";
import { getLanguage } from "@/lib/i18n/languages";
import { paths } from "@/lib/paths";

export const metadata: Metadata = { title: "메뉴 · Oaziz Menu" };

/** B · Menu editor. */
export default async function OwnerMenuPage() {
  const { restaurant } = await getOwnerSession();
  const { categories, dishes } = await getOwnerMenu(restaurant.id);
  return (
    <MenuEditor
      categories={categories}
      dishes={dishes}
      menuUpdatedAt={restaurant.menuUpdatedAt}
      guestUrl={paths.guest.restaurant(restaurant.slug)}
      menuLanguageName={getLanguage(restaurant.menuLanguage)?.nativeName ?? restaurant.menuLanguage}
    />
  );
}
