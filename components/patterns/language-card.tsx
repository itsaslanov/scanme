import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { cx } from "@/lib/cx";

/**
 * Language card (foundations.md → Patterns → Language card).
 * Flag · native name · English name. With `href` it is a link to that
 * language's menu; without, a plain button (design-system board).
 */
export function LanguageCard({
  href,
  lang,
  flagCountry,
  nativeName,
  englishName,
  selected = false,
  className,
}: {
  /** Link target. Not prefetched: a first-time guest would otherwise download every language's menu. */
  href?: string;
  /** The card's own language, for screen readers and fonts. */
  lang?: string;
  flagCountry?: string;
  nativeName: string;
  englishName: string;
  selected?: boolean;
  className?: string;
}) {
  const classes = cx(
    "flex min-h-[106px] w-full flex-col items-center justify-center gap-0.5 rounded-card-sm px-2 py-2 text-center transition",
    selected ? "border-[1.5px] border-terracotta bg-selected" : "border border-line bg-surface hover:bg-sand",
    className,
  );
  const content = (
    <>
      <Flag country={flagCountry} size={48} className="mb-2" />
      <span className="max-w-full truncate text-[15px] font-bold text-ink">{nativeName}</span>
      <span className="max-w-full truncate text-xs font-medium text-muted">{englishName}</span>
    </>
  );
  return href ? (
    <Link href={href} prefetch={false} lang={lang} aria-current={selected || undefined} className={classes}>
      {content}
    </Link>
  ) : (
    <button type="button" lang={lang} aria-pressed={selected} className={classes}>
      {content}
    </button>
  );
}

/** "More · 60+ languages" card: dashed terracotta border on sand, opens language search. */
export function MoreLanguagesCard({
  title,
  subtitle,
  href,
}: {
  title: string;
  subtitle: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex min-h-[106px] w-full flex-col items-center justify-center gap-0.5 rounded-card-sm border-[1.5px] border-dashed border-terracotta/50 bg-sand px-2 py-2 text-center transition hover:brightness-[0.98]"
    >
      <span className="mb-2 inline-flex size-10 items-center justify-center rounded-pill bg-surface text-ink">
        <Search size={20} strokeWidth={2} aria-hidden />
      </span>
      <span className="text-[15px] font-bold text-ink">{title}</span>
      <span className="text-xs font-medium whitespace-nowrap text-muted">{subtitle}</span>
    </Link>
  );
}

/** Round flag from public/flags. Without a flag, renders nothing. */
export function Flag({
  country,
  size,
  className,
}: {
  country?: string;
  size: number;
  className?: string;
}) {
  if (!country) return null;
  return (
    <Image
      src={`/flags/${country}.svg`}
      alt=""
      width={size}
      height={size}
      unoptimized
      className={cx("shrink-0 rounded-pill object-cover ring-1 ring-line", className)}
    />
  );
}

/** 2-letter code in a sand circle: stands in for a flag in "ALL LANGUAGES". */
export function LanguageCodeBadge({ code, size = 32 }: { code: string; size?: number }) {
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-pill bg-sand text-[11px] font-bold text-ink uppercase"
      style={{ width: size, height: size }}
    >
      {code.slice(0, 2)}
    </span>
  );
}
