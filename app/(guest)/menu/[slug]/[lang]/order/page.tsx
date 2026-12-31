import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ScreenSkeleton } from "@/components/guest/skeletons";
import { OrderScreen } from "@/components/guest/order-screen";
import { getGuestMenu } from "@/lib/data/guest";
import { getMessages, languageName } from "@/lib/i18n";
import { isSupportedLanguage } from "@/lib/i18n/languages";

/** 05 · Your order. */
export default function OrderPage({ params }: PageProps<"/menu/[slug]/[lang]/order">) {
  // params are awaited inside Suspense so unlisted URLs still get the App Shell (ISR).
  return (
    <Suspense fallback={<ScreenSkeleton variant="list" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/menu/[slug]/[lang]/order">, "params">) {
  const { slug, lang } = await params;
  if (!isSupportedLanguage(lang)) notFound();

  const menu = await getGuestMenu(slug, lang);
  if (!menu) notFound();
  const messages = getMessages(lang);
  // Menu language named in the guest's language, in the form "order.serverLanguage" needs.
  const serverLanguageName = languageName(messages, menu.restaurant.menuLanguage);

  return (
    <OrderScreen
      restaurant={menu.restaurant}
      dishesById={menu.dishesById}
      lang={lang}
      serverLanguageName={serverLanguageName}
      messages={messages}
    />
  );
}
