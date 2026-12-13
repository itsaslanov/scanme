import { notFound, redirect } from "next/navigation";
import { getGuestRestaurant } from "@/lib/data/guest";
import { getMessages, t } from "@/lib/i18n";
import { chooseGuestLanguage } from "@/lib/i18n/guest-language-actions";
import { readGuestLanguage } from "@/lib/i18n/guest-language";
import { DEFAULT_GUEST_LANGUAGE, suggestedLanguages } from "@/lib/i18n/languages";
import { Placeholder } from "@/components/dev/placeholder";

/** 01 · Language. Where the QR code lands. Skipped once a language is saved. */
export default async function LanguagePage({ params }: PageProps<"/menu/[slug]">) {
  const { slug } = await params;
  if (await readGuestLanguage()) redirect(`/${slug}/menu`);

  const restaurant = await getGuestRestaurant(slug, DEFAULT_GUEST_LANGUAGE);
  if (!restaurant) notFound();
  const m = getMessages(DEFAULT_GUEST_LANGUAGE);

  return (
    <Placeholder screen="01 · Language" spec="mobile.md → 01">
      <p className="text-lg font-bold">
        {restaurant.name} · {restaurant.areaLabel}
      </p>
      <p>{t(m, "language.greeting")}</p>
      <h2 className="text-xl font-extrabold">{t(m, "language.title")}</h2>
      <p>{t(m, "language.subtitle")}</p>
      <div className="grid grid-cols-3 gap-3">
        {suggestedLanguages().map((l) => (
          <form key={l.code} action={chooseGuestLanguage.bind(null, slug, l.code)}>
            <button className="w-full rounded-lg border p-3">
              <span className="block font-bold">{l.nativeName}</span>
              <span className="block text-xs">{l.englishName}</span>
            </button>
          </form>
        ))}
        <a href={`/${slug}/language`} className="rounded-lg border border-dashed p-3">
          <span className="block font-bold">{t(m, "language.more")}</span>
          <span className="block text-xs">{t(m, "language.moreCount")}</span>
        </a>
      </div>
      <p className="text-xs">{t(m, "language.switchAnytime")}</p>
    </Placeholder>
  );
}
