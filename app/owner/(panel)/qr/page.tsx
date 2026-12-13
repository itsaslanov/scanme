import type { Metadata } from "next";
import { QrScreen } from "@/components/owner/qr/qr-screen";
import { getOwnerQrStats, getOwnerSession } from "@/lib/data/owner";
import { absoluteUrl, displayUrl, paths } from "@/lib/paths";
import { LANGUAGE_NAME_KO } from "@/lib/i18n/owner-labels";

export const metadata: Metadata = { title: "QR 코드 · Oaziz Menu" };

/** C · QR codes. */
export default async function OwnerQrPage() {
  const { restaurant } = await getOwnerSession();
  const stats = await getOwnerQrStats(restaurant.id);
  const menuUrl = absoluteUrl(paths.guest.restaurant(restaurant.slug));
  return (
    <QrScreen
      menuUrl={menuUrl}
      displayLink={displayUrl(paths.guest.restaurant(restaurant.slug))}
      slug={restaurant.slug}
      latinName={restaurant.latinName}
      scansThisMonth={stats.scansThisMonth}
      topLanguageName={stats.topLanguage ? (LANGUAGE_NAME_KO[stats.topLanguage] ?? stats.topLanguage) : null}
    />
  );
}
