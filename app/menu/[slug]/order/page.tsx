import { notFound, redirect } from "next/navigation";
import { getGuestMenu } from "@/lib/data/guest";
import { getMessages, t } from "@/lib/i18n";
import { readGuestLanguage } from "@/lib/i18n/guest-language";
import { getLanguage } from "@/lib/i18n/languages";
import { Placeholder } from "@/components/dev/placeholder";
import { OrderSummary } from "../_dev/cart-demo";

/** 05 · Your order. */
export default async function OrderPage({ params }: PageProps<"/menu/[slug]/order">) {
  const { slug } = await params;
  const lang = await readGuestLanguage();
  if (!lang) redirect(`/${slug}`);

  const menu = await getGuestMenu(slug, lang);
  if (!menu) notFound();
  const m = getMessages(lang);
  // Menu language name in the guest's language. English names until dictionaries carry them.
  const serverLanguage = getLanguage(menu.restaurant.menuLanguage)?.englishName ?? "";

  return (
    <Placeholder screen="05 · Your order" spec="mobile.md → 05">
      <p className="text-2xl font-extrabold">{t(m, "order.title")}</p>
      <p className="text-sm">
        {menu.restaurant.name} · {menu.restaurant.areaLabel}
      </p>
      <OrderSummary
        slug={slug}
        dishesById={menu.dishesById}
        messages={m}
        serverLanguage={serverLanguage}
      />
    </Placeholder>
  );
}
