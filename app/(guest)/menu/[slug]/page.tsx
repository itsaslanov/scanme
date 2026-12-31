import { Suspense } from "react";
import { notFound } from "next/navigation";
import { GuestGate } from "@/components/guest/guest-gate";
import { ScreenSkeleton } from "@/components/guest/skeletons";
import { LanguageScreen } from "@/components/guest/language-screen";
import { getGuestRestaurant } from "@/lib/data/guest";
import { getMessages } from "@/lib/i18n";
import { DEFAULT_GUEST_LANGUAGE } from "@/lib/i18n/languages";

/**
 * 01 · Language. Where the QR code lands on a first visit. Guests who already
 * picked a language never see it: proxy.ts sends them to /menu/<slug>/<lang>.
 * No cookie read here, so this page is cached like the menu.
 */
export default function LanguagePage({ params }: PageProps<"/menu/[slug]">) {
  // params are awaited inside Suspense so unlisted URLs still get the App Shell (ISR).
  return (
    <Suspense fallback={<ScreenSkeleton variant="language" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/menu/[slug]">, "params">) {
  const { slug } = await params;
  return (
    <GuestGate slug={slug} lang={DEFAULT_GUEST_LANGUAGE}>
      <Language slug={slug} />
    </GuestGate>
  );
}

async function Language({ slug }: { slug: string }) {
  const restaurant = await getGuestRestaurant(slug, DEFAULT_GUEST_LANGUAGE);
  if (!restaurant) notFound();
  return <LanguageScreen restaurant={restaurant} messages={getMessages(DEFAULT_GUEST_LANGUAGE)} />;
}
