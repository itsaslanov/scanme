"use client";

import { Check, ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Flag, LanguageCodeBadge } from "@/components/patterns/language-card";
import { IconButton } from "@/components/ui/icon-button";
import type { LanguageCode } from "@/lib/domain/types";
import { t, type Messages } from "@/lib/i18n";
import { otherLanguages, suggestedLanguages, type Language } from "@/lib/i18n/languages";
import { cx } from "@/lib/cx";
import { LanguageForm } from "./language-form";
import { paths } from "@/lib/paths";

/**
 * 02 · Language (mobile.md → 02), opened from the menu's language pill.
 * Only the five suggested languages for now, so no search box; the "ALL
 * LANGUAGES" list comes back when more languages are switched on.
 */
export function LanguageSearch({
  slug,
  current,
  messages: m,
}: {
  slug: string;
  current: LanguageCode | null;
  messages: Messages;
}) {
  const router = useRouter();
  const suggested = suggestedLanguages();
  const others = otherLanguages();

  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push(current ? paths.guest.menu(slug) : paths.guest.restaurant(slug));
  };

  return (
    <div className="min-h-dvh px-5 pt-[calc(env(safe-area-inset-top)+12px)] pb-[calc(env(safe-area-inset-bottom)+24px)]">
      <header className="flex items-center gap-3">
        <IconButton icon={ChevronLeft} label={t(m, "a11y.back")} onClick={goBack} />
        <h1 className="text-h1 text-ink">{t(m, "language.title")}</h1>
      </header>

      {suggested.length > 0 && (
        // "SUGGESTED" only means something next to "ALL LANGUAGES".
        <LanguageList title={others.length > 0 ? t(m, "languageSearch.suggested") : undefined}>
          {suggested.map((l) => (
            <LanguageRow key={l.code} slug={slug} language={l} current={current} messages={m} />
          ))}
        </LanguageList>
      )}

      {others.length > 0 && (
        <LanguageList title={t(m, "languageSearch.all")}>
          {others.map((l) => (
            <LanguageRow key={l.code} slug={slug} language={l} current={current} messages={m} />
          ))}
        </LanguageList>
      )}
    </div>
  );
}

function LanguageList({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      {title && <h2 className="mb-2.5 text-label text-muted">{title}</h2>}
      <ul className="divide-y divide-line overflow-hidden rounded-card-sm border border-line bg-surface">
        {children}
      </ul>
    </section>
  );
}

function LanguageRow({
  slug,
  language: l,
  current,
  messages: m,
}: {
  slug: string;
  language: Language;
  current: LanguageCode | null;
  messages: Messages;
}) {
  const isCurrent = l.code === current;
  return (
    <li>
      <LanguageForm slug={slug} lang={l.code}>
        <button
          type="submit"
          lang={l.code}
          aria-current={isCurrent || undefined}
          className={cx(
            "flex h-[62px] w-full items-center gap-3.5 px-4 text-left transition",
            isCurrent ? "bg-selected" : "hover:bg-background",
          )}
        >
          {l.flagCountry ? <Flag country={l.flagCountry} size={32} /> : <LanguageCodeBadge code={l.code} />}
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-[15px] font-semibold text-ink">{l.nativeName}</span>
            <span className="truncate text-xs font-medium text-muted">
              {isCurrent ? t(m, "languageSearch.current", { language: l.englishName }) : l.englishName}
            </span>
          </span>
          {isCurrent && <Check size={20} strokeWidth={2.5} className="text-terracotta" aria-hidden />}
        </button>
      </LanguageForm>
    </li>
  );
}
