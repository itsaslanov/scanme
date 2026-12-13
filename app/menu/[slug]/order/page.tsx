import { Suspense } from "react";
import { ScreenSkeleton } from "@/components/guest/skeletons";
import { notFound, redirect } from "next/navigation";
import { OrderScreen } from "@/components/guest/order-screen";
import { getGuestMenu } from "@/lib/data/guest";
import { getMessages } from "@/lib/i18n";
import { readGuestLanguage } from "@/lib/i18n/guest-language";
import { getLanguage } from "@/lib/i18n/languages";
import { paths } from "@/lib/paths";

/** 05 · Your order. */
export default function OrderPage({ params }: PageProps<"/menu/[slug]/order">) {
  // URL + cookie reads stay inside Suspense so client navigations can show the shell instantly.
  return (
    <Suspense fallback={<ScreenSkeleton variant="list" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/menu/[slug]/order">, "params">) {
  const { slug } = await params;
  const lang = await readGuestLanguage();
  if (!lang) redirect(paths.guest.restaurant(slug));

  const menu = await getGuestMenu(slug, lang);
  if (!menu) notFound();
  // Menu language named for the guest. English names until dictionaries carry language names.
  const serverLanguageName = getLanguage(menu.restaurant.menuLanguage)?.englishName ?? "";

  return (
    <OrderScreen
      restaurant={menu.restaurant}
      dishesById={menu.dishesById}
      lang={lang}
      serverLanguageName={serverLanguageName}
      messages={getMessages(lang)}
    />
  );
}
