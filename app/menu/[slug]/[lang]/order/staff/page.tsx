import { Suspense } from "react";
import { ScreenSkeleton } from "@/components/guest/skeletons";
import { notFound, redirect } from "next/navigation";
import { StaffScreen } from "@/components/guest/staff-screen";
import { getGuestMenu } from "@/lib/data/guest";
import { getMessages } from "@/lib/i18n";
import { readGuestLanguage } from "@/lib/i18n/guest-language";
import { getLanguage } from "@/lib/i18n/languages";
import { getStaffMessages } from "@/lib/i18n/messages/staff";
import { paths } from "@/lib/paths";

/** 06 · Staff view. The card is in the restaurant's menu language. */
export default function StaffPage({ params }: PageProps<"/menu/[slug]/order/staff">) {
  // URL + cookie reads stay inside Suspense so client navigations can show the shell instantly.
  return (
    <Suspense fallback={<ScreenSkeleton variant="dark" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/menu/[slug]/order/staff">, "params">) {
  const { slug } = await params;
  const lang = await readGuestLanguage();
  if (!lang) redirect(paths.guest.restaurant(slug));

  const menu = await getGuestMenu(slug, lang);
  if (!menu) notFound();
  const { restaurant } = menu;

  return (
    <StaffScreen
      slug={slug}
      dishesById={menu.dishesById}
      restaurantName={restaurant.originalName}
      menuLanguage={restaurant.menuLanguage}
      guestLanguageName={getLanguage(lang)?.nativeName ?? lang}
      lang={lang}
      staff={getStaffMessages(restaurant.menuLanguage)}
      messages={getMessages(lang)}
    />
  );
}
