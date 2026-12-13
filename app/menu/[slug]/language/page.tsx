import { getMessages, t } from "@/lib/i18n";
import { chooseGuestLanguage } from "@/lib/i18n/guest-language-actions";
import { readGuestLanguage } from "@/lib/i18n/guest-language";
import {
  DEFAULT_GUEST_LANGUAGE,
  otherLanguages,
  suggestedLanguages,
  type Language,
} from "@/lib/i18n/languages";
import { Placeholder } from "@/components/dev/placeholder";

/** 02 · Language search. Opened from "More" and from the menu's language pill. */
export default async function LanguageSearchPage({
  params,
}: PageProps<"/menu/[slug]/language">) {
  const { slug } = await params;
  const current = await readGuestLanguage();
  const m = getMessages(current ?? DEFAULT_GUEST_LANGUAGE);

  const row = (l: Language) => (
    <li key={l.code}>
      <form action={chooseGuestLanguage.bind(null, slug, l.code)}>
        <button className="w-full p-2 text-left">
          <b>{l.nativeName}</b>{" "}
          <span className="text-xs">
            {l.code === current
              ? t(m, "languageSearch.current", { language: l.englishName })
              : l.englishName}
          </span>
        </button>
      </form>
    </li>
  );

  return (
    <Placeholder screen="02 · Language search" spec="mobile.md → 02">
      <p className="text-xs font-bold">{t(m, "languageSearch.suggested")}</p>
      <ul className="divide-y rounded-lg border">{suggestedLanguages().map(row)}</ul>
      <p className="text-xs font-bold">{t(m, "languageSearch.all")}</p>
      <ul className="divide-y rounded-lg border">{otherLanguages().map(row)}</ul>
    </Placeholder>
  );
}
