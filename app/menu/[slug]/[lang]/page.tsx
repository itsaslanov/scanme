import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ScreenSkeleton } from "@/components/guest/skeletons";
import { MenuScreen } from "@/components/guest/menu-screen";
import { getGuestMenu, withPopularBadges } from "@/lib/data/guest";
import { getMessages } from "@/lib/i18n";
import { isSupportedLanguage } from "@/lib/i18n/languages";

/** 03 · Menu, with 04 Dish detail (?dish=), 07 No results (search mode) and the language sheet. */
export default function MenuPage({ params }: PageProps<"/menu/[slug]/[lang]">) {
  // params are awaited inside Suspense so unlisted URLs still get the App Shell (ISR).
  return (
    <Suspense fallback={<ScreenSkeleton variant="list" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/menu/[slug]/[lang]">, "params">) {
  const { slug, lang } = await params;
  if (!isSupportedLanguage(lang)) notFound();

  const menu = await getGuestMenu(slug, lang);
  if (!menu) notFound();
  return <MenuScreen menu={await withPopularBadges(menu)} lang={lang} messages={getMessages(lang)} />;
}
