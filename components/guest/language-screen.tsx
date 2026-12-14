import { Globe } from "lucide-react";
import { LogoMark } from "@/components/ui/logo";
import { LanguageCard } from "@/components/patterns/language-card";
import type { GuestRestaurant } from "@/lib/data/guest";
import { t, type Messages } from "@/lib/i18n";
import { suggestedLanguages } from "@/lib/i18n/languages";
import { paths } from "@/lib/paths";

/**
 * 01 · Language (mobile.md → 01). First screen after scanning the QR.
 * Only the five suggested languages for now, so no "More" search card.
 * Each card links to that language's menu (/menu/<slug>/<lang>), which then
 * remembers the choice for the next scan.
 */
export function LanguageScreen({
  restaurant,
  messages: m,
}: {
  restaurant: GuestRestaurant;
  messages: Messages;
}) {
  const slug = restaurant.slug;
  return (
    <div className="flex min-h-dvh flex-col">
      {/* Hero */}
      <header className="relative h-[290px] shrink-0 overflow-hidden bg-forest pt-[calc(env(safe-area-inset-top)+28px)] text-center">
        <span aria-hidden className="absolute -top-28 -right-24 size-72 rounded-pill bg-white/5" />
        <span aria-hidden className="absolute top-40 -left-20 size-40 rounded-pill bg-white/5" />
        <div className="relative flex flex-col items-center">
          <LogoMark size={64} />
          <h1 className="mt-4 text-[28px] leading-tight font-extrabold tracking-[-0.025em] text-white">
            {restaurant.name}
          </h1>
          <p className="mt-3 inline-flex h-7 items-center rounded-pill bg-terracotta px-3 text-[13px] font-semibold text-white">
            {restaurant.areaLabel}
          </p>
        </div>
      </header>

      {/* Sheet */}
      <main className="relative -mt-7 flex flex-1 flex-col rounded-t-sheet bg-background px-5 pt-6 pb-[calc(env(safe-area-inset-bottom)+24px)]">
        <p className="text-[13px] font-semibold text-ink">{t(m, "language.greeting")}</p>
        <h2 className="mt-2.5 text-[28px] leading-tight font-extrabold tracking-[-0.025em] text-ink">
          {t(m, "language.title")}
        </h2>
        <p className="mt-2 text-body text-muted">{t(m, "language.subtitle")}</p>

        <div className="mt-5 grid grid-cols-3 gap-3">
          {suggestedLanguages().map((l) => (
            <LanguageCard
              key={l.code}
              href={paths.guest.menu(slug, l.code)}
              lang={l.code}
              flagCountry={l.flagCountry}
              nativeName={l.nativeName}
              englishName={l.englishName}
            />
          ))}
        </div>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-xs font-medium text-muted">
          <Globe size={14} strokeWidth={2} aria-hidden />
          {t(m, "language.switchAnytime")}
        </p>
      </main>
    </div>
  );
}
