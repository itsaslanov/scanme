import { notFound, redirect } from "next/navigation";
import { getGuestMenu } from "@/lib/data/guest";
import { formatWon } from "@/lib/format";
import { getMessages, t } from "@/lib/i18n";
import { readGuestLanguage } from "@/lib/i18n/guest-language";
import { Placeholder } from "@/components/dev/placeholder";
import { AddButton, OrderBar } from "../_dev/cart-demo";

/** 03 · Menu (04 Dish detail opens over it via ?dish=, 07 No results is its search mode). */
export default async function MenuPage({ params }: PageProps<"/menu/[slug]/menu">) {
  const { slug } = await params;
  const lang = await readGuestLanguage();
  if (!lang) redirect(`/${slug}`);

  const menu = await getGuestMenu(slug, lang);
  if (!menu) notFound();
  const m = getMessages(lang);
  const { restaurant, sections, dishesById } = menu;

  return (
    <Placeholder screen="03 · Menu" spec="mobile.md → 03">
      <p className="text-2xl font-extrabold">{restaurant.name}</p>
      <p className="text-sm">
        lang: <b>{lang}</b> ·{" "}
        <a href={`/${slug}/language`} className="underline">
          {lang.toUpperCase()} ▾
        </a>
      </p>
      {sections.map((s) => (
        <div key={s.id} className="space-y-2 pb-4">
          <h2 className="text-xl font-extrabold">
            {s.kind === "chefs-picks" ? t(m, "menu.chefsPicks") : s.name}
          </h2>
          <ul className="divide-y rounded-lg border">
            {s.dishes.map((d) => (
              <li key={d.id} className={`flex justify-between p-2 ${d.isAvailable ? "" : "opacity-50"}`}>
                <span>
                  <b>{d.name}</b>
                  <span className="block text-xs">
                    {[d.originalName, d.gloss].filter(Boolean).join(" · ")}
                  </span>
                  <span className="block text-xs">
                    {d.isSignature && `★ ${t(m, "menu.chefsPick")} `}
                    {d.dietTags.map((tag) => t(m, `tag.${tag}`)).join(", ")}
                    {d.spiceLevel ? ` · ${t(m, "tag.spicy")}` : ""}
                  </span>
                  <b>{formatWon(d.price)}</b>
                </span>
                <AddButton slug={slug} dish={d} />
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="h-24" />
      <OrderBar slug={slug} dishesById={dishesById} messages={m} />
    </Placeholder>
  );
}
