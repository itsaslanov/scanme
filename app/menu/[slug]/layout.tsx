import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { getGuestGate } from "@/lib/data/guest";
import { getMessages, t } from "@/lib/i18n";
import { readGuestLanguage } from "@/lib/i18n/guest-language";
import { DEFAULT_GUEST_LANGUAGE } from "@/lib/i18n/languages";
import { Placeholder } from "@/components/dev/placeholder";

/**
 * Every guest route for a restaurant passes through this gate:
 * platform maintenance → 09 Back soon, suspended → 08 Menu unavailable,
 * unknown slug → 404. Otherwise the page renders.
 */
export default function RestaurantLayout({ children, params }: LayoutProps<"/menu/[slug]">) {
  return (
    <Suspense fallback={null}>
      <Gate params={params}>{children}</Gate>
    </Suspense>
  );
}

async function Gate({
  params,
  children,
}: {
  params: Promise<{ slug: string }>;
  children: ReactNode;
}) {
  const { slug } = await params;
  const gate = await getGuestGate(slug);
  if (gate === "not-found") notFound();
  if (gate === "ok") return children;

  const m = getMessages((await readGuestLanguage()) ?? DEFAULT_GUEST_LANGUAGE);

  if (gate === "suspended") {
    return (
      <Placeholder screen="08 · Menu unavailable" spec="mobile.md → 08">
        <h2 className="text-xl font-extrabold">{t(m, "unavailable.title")}</h2>
        <p>{t(m, "unavailable.body")}</p>
        <p className="text-xs">{t(m, "poweredBy")}</p>
      </Placeholder>
    );
  }

  return (
    <Placeholder screen="09 · Back soon" spec="mobile.md → 09">
      <h2 className="text-xl font-extrabold">{t(m, "backSoon.title")}</h2>
      <p>{t(m, "backSoon.body")}</p>
      <a href="" className="underline">
        {t(m, "backSoon.tryAgain")}
      </a>
      <p className="text-xs">{t(m, "poweredBy")}</p>
    </Placeholder>
  );
}
