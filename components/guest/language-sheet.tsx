"use client";

import Link from "next/link";
import { Check, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Flag, LanguageCodeBadge } from "@/components/patterns/language-card";
import { IconButton } from "@/components/ui/icon-button";
import type { LanguageCode } from "@/lib/domain/types";
import { t, type Messages } from "@/lib/i18n";
import { otherLanguages, suggestedLanguages, type Language } from "@/lib/i18n/languages";
import { cx } from "@/lib/cx";
import { paths } from "@/lib/paths";

/**
 * 02 · Language (mobile.md → 02), as a bottom sheet over the menu, opened from
 * the language pill. Each row links to that language's menu
 * (/menu/<slug>/<lang>). The links are prefetched once the sheet is open, so
 * switching is instant; nothing is downloaded before the guest opens it.
 * `replace`: switching language doesn't add a Back step per language.
 * Only the five suggested languages for now; "ALL LANGUAGES" comes back when
 * more are switched on.
 */
export function LanguageSheet({
  slug,
  current,
  messages: m,
  onClose,
}: {
  slug: string;
  current: LanguageCode;
  messages: Messages;
  onClose: () => void;
}) {
  const suggested = suggestedLanguages();
  const others = otherLanguages();
  const closeRef = useRef<HTMLButtonElement>(null);

  // Escape closes; the menu behind doesn't scroll; focus starts on ✕.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  const row = (l: Language) => (
    <LanguageRow key={l.code} slug={slug} language={l} current={current} messages={m} onCurrent={onClose} />
  );

  return (
    <div className="fixed inset-0 z-50 mx-auto max-w-[430px]" role="dialog" aria-modal="true" aria-labelledby="language-title">
      <button
        type="button"
        aria-label={t(m, "a11y.close")}
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 animate-[fade-in_160ms_ease-out] bg-ink/45"
      />
      <div className="absolute inset-x-0 bottom-0 flex max-h-[calc(100dvh-72px)] animate-[sheet-up_220ms_cubic-bezier(0.2,0.8,0.2,1)] flex-col overflow-hidden rounded-t-sheet bg-background shadow-floating">
        <header className="flex items-center justify-between gap-3 px-5 pt-5">
          <h2 id="language-title" className="text-h2 text-ink">
            {t(m, "language.title")}
          </h2>
          <IconButton ref={closeRef} icon={X} label={t(m, "a11y.close")} size={40} tone="surface" onClick={onClose} />
        </header>

        <div className="overflow-y-auto overscroll-contain px-5 pb-[calc(env(safe-area-inset-bottom)+24px)]">
          {suggested.length > 0 && (
            // "SUGGESTED" only means something next to "ALL LANGUAGES".
            <LanguageList title={others.length > 0 ? t(m, "languageSearch.suggested") : undefined}>
              {suggested.map(row)}
            </LanguageList>
          )}
          {others.length > 0 && <LanguageList title={t(m, "languageSearch.all")}>{others.map(row)}</LanguageList>}
        </div>
      </div>
    </div>
  );
}

function LanguageList({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section className="mt-5">
      {title && <h3 className="mb-2.5 text-label text-muted">{title}</h3>}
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
  onCurrent,
}: {
  slug: string;
  language: Language;
  current: LanguageCode;
  messages: Messages;
  /** Tapping the language already shown just closes the sheet. */
  onCurrent: () => void;
}) {
  const isCurrent = l.code === current;
  const className = cx(
    "flex h-[62px] w-full items-center gap-3.5 px-4 text-left transition",
    isCurrent ? "bg-selected" : "hover:bg-background",
  );
  const content = (
    <>
      {l.flagCountry ? <Flag country={l.flagCountry} size={32} /> : <LanguageCodeBadge code={l.code} />}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[15px] font-semibold text-ink">{l.nativeName}</span>
        <span className="truncate text-xs font-medium text-muted">
          {isCurrent ? t(m, "languageSearch.current", { language: l.englishName }) : l.englishName}
        </span>
      </span>
      {isCurrent && <Check size={20} strokeWidth={2.5} className="text-terracotta" aria-hidden />}
    </>
  );
  return (
    <li>
      {isCurrent ? (
        <button type="button" lang={l.code} aria-current="true" onClick={onCurrent} className={className}>
          {content}
        </button>
      ) : (
        <Link href={paths.guest.menu(slug, l.code)} replace lang={l.code} className={className}>
          {content}
        </Link>
      )}
    </li>
  );
}
