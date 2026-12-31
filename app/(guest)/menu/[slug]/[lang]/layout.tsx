import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { GuestGate } from "@/components/guest/guest-gate";
import { RememberLanguage } from "@/components/guest/remember-language";
import { ScreenSkeleton } from "@/components/guest/skeletons";
import { isSupportedLanguage } from "@/lib/i18n/languages";

/**
 * /menu/<slug>/<lang>/…: the menu, order and staff pages in one guest
 * language. Everything here depends only on the URL (no cookies), so each
 * restaurant × language is rendered once, cached, and re-rendered only when
 * its cache tag expires (owner edit, new translation, admin status change).
 */
export default function GuestLanguageLayout({ children, params }: LayoutProps<"/menu/[slug]/[lang]">) {
  // params are awaited inside Suspense so unlisted URLs still get the App Shell (ISR).
  return (
    <Suspense fallback={<ScreenSkeleton variant="list" />}>
      <Gate params={params}>{children}</Gate>
    </Suspense>
  );
}

async function Gate({ params, children }: { params: Promise<{ slug: string; lang: string }>; children: ReactNode }) {
  const { slug, lang } = await params;
  if (!isSupportedLanguage(lang)) notFound();
  return (
    <GuestGate slug={slug} lang={lang}>
      {children}
      <RememberLanguage lang={lang} />
    </GuestGate>
  );
}
