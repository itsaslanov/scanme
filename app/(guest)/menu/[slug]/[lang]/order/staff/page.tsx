import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ScreenSkeleton } from "@/components/guest/skeletons";
import { StaffScreen } from "@/components/guest/staff-screen";
import { getGuestMenu } from "@/lib/data/guest";
import { getMessages } from "@/lib/i18n";
import { getLanguage, isSupportedLanguage } from "@/lib/i18n/languages";
import { getStaffMessages } from "@/lib/i18n/messages/staff";

/** 06 · Staff view. The card is in the restaurant's menu language. */
export default function StaffPage({ params }: PageProps<"/menu/[slug]/[lang]/order/staff">) {
  // params are awaited inside Suspense so unlisted URLs still get the App Shell (ISR).
  return (
    <Suspense fallback={<ScreenSkeleton variant="dark" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/menu/[slug]/[lang]/order/staff">, "params">) {
  const { slug, lang } = await params;
  if (!isSupportedLanguage(lang)) notFound();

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
