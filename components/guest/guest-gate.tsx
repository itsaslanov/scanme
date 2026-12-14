import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getGuestGate } from "@/lib/data/guest";
import type { LanguageCode } from "@/lib/domain/types";
import { getMessages } from "@/lib/i18n";
import { StatusScreen } from "./status-screen";

/**
 * Every guest page of a restaurant passes through this gate:
 * platform maintenance → 09 Back soon, suspended → 08 Menu unavailable,
 * unknown slug → 404. Otherwise the page renders.
 *
 * The language comes from the URL, never the cookie, so the page stays
 * cacheable on the CDN. getGuestGate is cached and tagged, so suspending a
 * restaurant or turning on maintenance updates the cached pages.
 */
export async function GuestGate({
  slug,
  lang,
  children,
}: {
  slug: string;
  lang: LanguageCode;
  children: ReactNode;
}) {
  const gate = await getGuestGate(slug);
  if (gate === "not-found") notFound();
  if (gate === "ok") return children;
  return <StatusScreen kind={gate} messages={getMessages(lang)} />;
}
