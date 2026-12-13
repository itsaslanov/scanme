import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { StatusScreen } from "@/components/guest/status-screen";
import { getGuestGate } from "@/lib/data/guest";
import { getMessages } from "@/lib/i18n";
import { readGuestLanguage } from "@/lib/i18n/guest-language";
import { DEFAULT_GUEST_LANGUAGE } from "@/lib/i18n/languages";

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
  return <StatusScreen kind={gate} messages={m} />;
}
