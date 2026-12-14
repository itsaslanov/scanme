import type { Metadata } from "next";
import { getOwnerT } from "@/lib/i18n/owner/server";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/owner/panel-skeleton";
import { QrScreen } from "@/components/owner/qr/qr-screen";
import { getOwnerPopularDishes, getOwnerQrStats, getOwnerSession } from "@/lib/data/owner";
import { absoluteUrl, displayUrl, paths } from "@/lib/paths";
import { languageLabel } from "@/lib/i18n/owner";

/** Title in the owner's language (the layout already reads the language cookie, so this renders per request). */
export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getOwnerT())("meta.qr")} · Oaziz Menu` };
}

/** C · QR codes. */
export default function OwnerQrPage() {
  // The session read streams behind this boundary, so navigating here shows the shell at once.
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const { restaurant } = await getOwnerSession();
  const t = await getOwnerT();
  const [stats, popular] = await Promise.all([getOwnerQrStats(), getOwnerPopularDishes()]);
  const menuUrl = absoluteUrl(paths.guest.restaurant(restaurant.slug));
  return (
    <QrScreen
      menuUrl={menuUrl}
      displayLink={displayUrl(paths.guest.restaurant(restaurant.slug))}
      slug={restaurant.slug}
      latinName={restaurant.latinName}
      scansThisMonth={stats.scansThisMonth}
      topLanguageName={stats.topLanguage ? languageLabel(t, stats.topLanguage) : null}
      popularDishes={popular.ranking}
      popularBadgeIds={popular.badgeIds}
    />
  );
}
