import { Suspense } from "react";
import { ScreenSkeleton } from "@/components/guest/skeletons";
import { notFound, redirect } from "next/navigation";
import { LanguageScreen } from "@/components/guest/language-screen";
import { getGuestRestaurant } from "@/lib/data/guest";
import { getMessages } from "@/lib/i18n";
import { readGuestLanguage } from "@/lib/i18n/guest-language";
import { DEFAULT_GUEST_LANGUAGE } from "@/lib/i18n/languages";
import { paths } from "@/lib/paths";

/** 01 · Language. Where the QR code lands. Skipped once a language is saved (proxy redirects). */
export default function LanguagePage({ params }: PageProps<"/menu/[slug]">) {
  // URL + cookie reads stay inside Suspense so client navigations can show the shell instantly.
  return (
    <Suspense fallback={<ScreenSkeleton variant="blank" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/menu/[slug]">, "params">) {
  const { slug } = await params;
  if (await readGuestLanguage()) redirect(paths.guest.menu(slug));

  const restaurant = await getGuestRestaurant(slug, DEFAULT_GUEST_LANGUAGE);
  if (!restaurant) notFound();
  return <LanguageScreen restaurant={restaurant} messages={getMessages(DEFAULT_GUEST_LANGUAGE)} />;
}
