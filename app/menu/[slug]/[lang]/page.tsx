import { Suspense } from "react";
import { ScreenSkeleton } from "@/components/guest/skeletons";
import { notFound, redirect } from "next/navigation";
import { MenuScreen } from "@/components/guest/menu-screen";
import { getGuestMenu } from "@/lib/data/guest";
import { getMessages } from "@/lib/i18n";
import { readGuestLanguage } from "@/lib/i18n/guest-language";
import { paths } from "@/lib/paths";

/** 03 · Menu, with 04 Dish detail (?dish=) and 07 No results (search mode). */
export default function MenuPage({ params }: PageProps<"/menu/[slug]/menu">) {
  // URL + cookie reads stay inside Suspense so client navigations can show the shell instantly.
  return (
    <Suspense fallback={<ScreenSkeleton variant="list" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/menu/[slug]/menu">, "params">) {
  const { slug } = await params;
  const lang = await readGuestLanguage();
  if (!lang) redirect(paths.guest.restaurant(slug));

  const menu = await getGuestMenu(slug, lang);
  if (!menu) notFound();
  return <MenuScreen menu={menu} lang={lang} messages={getMessages(lang)} />;
}
