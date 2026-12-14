import type { ReactNode } from "react";
import { getOwnerLocale } from "@/lib/i18n/owner/server";
import { OwnerI18nProvider } from "./i18n";

/**
 * Server half of the owner language: reads the cookie and provides it to the
 * client components below. Reads the request, so it sits inside <Suspense>.
 */
export async function OwnerI18n({ children }: { children: ReactNode }) {
  return <OwnerI18nProvider locale={await getOwnerLocale()}>{children}</OwnerI18nProvider>;
}
