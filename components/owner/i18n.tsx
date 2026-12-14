"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useTransition, type ReactNode } from "react";
import { setOwnerLocale } from "@/lib/i18n/owner/actions";
import { DEFAULT_OWNER_LOCALE, OWNER_LOCALES, ownerT, type OwnerLocale, type OwnerT } from "@/lib/i18n/owner";
import { cx } from "@/lib/cx";

/**
 * Owner panel language on the client. The server reads the cookie and renders
 * <OwnerI18nProvider locale>; client components call useOwnerI18n() for t().
 */

const OwnerI18nContext = createContext<{ locale: OwnerLocale; t: OwnerT }>({
  locale: DEFAULT_OWNER_LOCALE,
  t: ownerT(DEFAULT_OWNER_LOCALE),
});

export function OwnerI18nProvider({ locale, children }: { locale: OwnerLocale; children: ReactNode }) {
  const value = useMemo(() => ({ locale, t: ownerT(locale) }), [locale]);
  // The owner root layout is static (lang="ko"); keep <html lang> in step for screen readers and fonts.
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return <OwnerI18nContext.Provider value={value}>{children}</OwnerI18nContext.Provider>;
}

export function useOwnerI18n() {
  return useContext(OwnerI18nContext);
}

const LABEL: Record<OwnerLocale, { short: string; long: string }> = {
  ko: { short: "KO", long: "한국어" },
  en: { short: "EN", long: "English" },
};

/**
 * 한국어 / English switch. `dark` sits in the forest sidebar (short labels),
 * `light` on the sign-in pages (full names). Saves the cookie, then re-renders.
 */
export function OwnerLanguageSwitch({ tone }: { tone: "dark" | "light" }) {
  const { locale, t } = useOwnerI18n();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const choose = (l: OwnerLocale) =>
    l !== locale &&
    startTransition(async () => {
      if ((await setOwnerLocale(l)).ok) router.refresh();
    });

  return (
    <div
      role="radiogroup"
      aria-label={t("common.language")}
      className={cx(
        "inline-flex shrink-0 items-center rounded-pill p-0.5",
        tone === "dark" ? "bg-white/10" : "border border-line bg-surface",
        pending && "opacity-60",
      )}
    >
      {OWNER_LOCALES.map((l) => {
        const active = l === locale;
        return (
          <button
            key={l}
            type="button"
            role="radio"
            aria-checked={active}
            lang={l}
            title={LABEL[l].long}
            disabled={pending}
            onClick={() => choose(l)}
            className={cx(
              "inline-flex items-center rounded-pill font-bold transition",
              tone === "dark" ? "h-5 px-1.5 text-[11px]" : "h-7 px-3 text-xs",
              active
                ? tone === "dark"
                  ? "bg-white text-forest"
                  : "bg-forest text-white"
                : tone === "dark"
                  ? "text-white/70 hover:text-white"
                  : "text-muted hover:text-ink",
            )}
          >
            {tone === "dark" ? LABEL[l].short : LABEL[l].long}
          </button>
        );
      })}
    </div>
  );
}
