import { notFound, redirect } from "next/navigation";
import { getGuestMenu } from "@/lib/data/guest";
import { getMessages } from "@/lib/i18n";
import { readGuestLanguage } from "@/lib/i18n/guest-language";
import { getLanguage } from "@/lib/i18n/languages";
import { getStaffMessages } from "@/lib/i18n/messages/staff";
import { Placeholder } from "@/components/dev/placeholder";
import { StaffCard } from "../../_dev/cart-demo";

/** 06 · Staff view. The card is in the restaurant's menu language. */
export default async function StaffPage({ params }: PageProps<"/menu/[slug]/order/staff">) {
  const { slug } = await params;
  const lang = await readGuestLanguage();
  if (!lang) redirect(`/${slug}`);

  const menu = await getGuestMenu(slug, lang);
  if (!menu) notFound();
  const { restaurant } = menu;

  return (
    <Placeholder screen="06 · Staff view" spec="mobile.md → 06">
      <StaffCard
        slug={slug}
        dishesById={menu.dishesById}
        restaurantName={restaurant.originalName}
        guestLanguageName={getLanguage(lang)?.nativeName ?? lang}
        staff={getStaffMessages(restaurant.menuLanguage)}
        messages={getMessages(lang)}
      />
    </Placeholder>
  );
}
