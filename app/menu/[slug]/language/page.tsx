import { Suspense } from "react";
import { ScreenSkeleton } from "@/components/guest/skeletons";
import { LanguageSearch } from "@/components/guest/language-search";
import { getMessages } from "@/lib/i18n";
import { readGuestLanguage } from "@/lib/i18n/guest-language";
import { DEFAULT_GUEST_LANGUAGE } from "@/lib/i18n/languages";

/** 02 · Language search. Opened from "More" and from the menu's language pill. */
export default function LanguageSearchPage({ params }: PageProps<"/menu/[slug]/language">) {
  // URL + cookie reads stay inside Suspense so client navigations can show the shell instantly.
  return (
    <Suspense fallback={<ScreenSkeleton variant="blank" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/menu/[slug]/language">, "params">) {
  const { slug } = await params;
  const current = await readGuestLanguage();
  return (
    <LanguageSearch
      slug={slug}
      current={current}
      messages={getMessages(current ?? DEFAULT_GUEST_LANGUAGE)}
    />
  );
}
