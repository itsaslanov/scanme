import type { Metadata } from "next";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/owner/panel-skeleton";
import { QrScreen } from "@/components/owner/qr/qr-screen";
import { getOwnerPopularDishes, getOwnerQrStats, getOwnerSession } from "@/lib/data/owner";
import { absoluteUrl, displayUrl, paths } from "@/lib/paths";
import { LANGUAGE_NAME_KO } from "@/lib/i18n/owner-labels";

export const metadata: Metadata = { title: "QR 코드 · Oaziz Menu" };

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
  const [stats, popular] = await Promise.all([getOwnerQrStats(), getOwnerPopularDishes()]);
  const menuUrl = absoluteUrl(paths.guest.restaurant(restaurant.slug));
  return (
    <QrScreen
      menuUrl={menuUrl}
      displayLink={displayUrl(paths.guest.restaurant(restaurant.slug))}
      slug={restaurant.slug}
      latinName={restaurant.latinName}
      scansThisMonth={stats.scansThisMonth}
      topLanguageName={stats.topLanguage ? (LANGUAGE_NAME_KO[stats.topLanguage] ?? stats.topLanguage) : null}
      popularDishes={popular.ranking}
      popularBadgeIds={popular.badgeIds}
    />
  );
}
