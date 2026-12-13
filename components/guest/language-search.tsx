"use client";

import { Check, ChevronLeft, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Flag, LanguageCodeBadge } from "@/components/patterns/language-card";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/field";
import type { LanguageCode } from "@/lib/domain/types";
import { t, type Messages } from "@/lib/i18n";
import { otherLanguages, suggestedLanguages, type Language } from "@/lib/i18n/languages";
import { cx } from "@/lib/cx";
import { LanguageForm } from "./language-form";
import { paths } from "@/lib/paths";

/** 02 · Language search (mobile.md → 02). */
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
  const [query, setQuery] = useState("");

  const [suggested, others] = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (l: Language) =>
      !q ||
      l.nativeName.toLowerCase().includes(q) ||
      l.englishName.toLowerCase().includes(q) ||
      l.code === q;
    return [suggestedLanguages().filter(match), otherLanguages().filter(match)];
  }, [query]);

  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push(current ? paths.guest.menu(slug) : paths.guest.restaurant(slug));
  };

  return (
    <div className="min-h-dvh px-5 pt-[calc(env(safe-area-inset-top)+12px)] pb-[calc(env(safe-area-inset-bottom)+24px)]">
      <header className="flex items-center gap-3">
        <IconButton icon={ChevronLeft} label={t(m, "a11y.back")} onClick={goBack} />
        <Input
          autoFocus
          type="search"
          enterKeyHint="search"
          icon={Search}
          iconClassName="text-ink"
          radius="card-sm"
          shellClassName="flex-1"
          placeholder={t(m, "languageSearch.placeholder")}
          aria-label={t(m, "languageSearch.placeholder")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          trailing={
            query && (
              <IconButton icon={X} label={t(m, "search.clear")} size={28} tone="sand" onClick={() => setQuery("")} />
            )
          }
        />
      </header>

      {suggested.length > 0 && (
        <LanguageList title={t(m, "languageSearch.suggested")}>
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

function LanguageList({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2.5 text-label text-muted">{title}</h2>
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
