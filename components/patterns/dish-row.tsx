import Image from "next/image";
import { Utensils } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

/**
 * Dish row (foundations.md → Patterns → Dish row, customer app).
 * Photo · name · local name + gloss · tags · price · Add / Qty.
 *
 * Presentational: tags and the add/stepper control come in as nodes, so the
 * caller decides labels (i18n) and cart wiring. `onOpen` makes the card
 * (not the control) open dish detail.
 */
export function DishRow({
  name,
  subtitle,
  photoUrl,
  tags,
  price,
  action,
  faded = false,
  onOpen,
  openLabel,
}: {
  name: string;
  /** "삼겹살 · Grilled pork belly" */
  subtitle?: string;
  photoUrl: string | null;
  tags?: ReactNode;
  /** Already formatted: "₩16,000" */
  price: string;
  /** AddButton or QuantityStepper. */
  action?: ReactNode;
  /** Sold out: card at 50%. */
  faded?: boolean;
  onOpen?: () => void;
  /** Accessible name for the open-detail button, e.g. the dish name. */
  openLabel?: string;
}) {
  return (
    <article
      className={cx(
        "relative flex gap-3.5 rounded-card border border-line bg-surface p-3 shadow-card",
        faded && "opacity-50",
      )}
    >
      {onOpen && (
        // Full-card hit area for "open detail"; the action sits above it.
        <button
          type="button"
          onClick={onOpen}
          aria-label={openLabel ?? name}
          className="absolute inset-0 rounded-card"
        />
      )}
      <DishPhoto src={photoUrl} alt="" size={104} />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h3 className="text-h3 text-ink">{name}</h3>
        {subtitle && <p className="truncate text-[13px] font-medium text-muted">{subtitle}</p>}
        {tags && <div className="flex flex-wrap gap-1.5">{tags}</div>}
        <div className="mt-auto flex items-center justify-between gap-2 pt-0.5">
          <span className="text-lg font-extrabold text-ink tabular-nums">{price}</span>
          {action && <div className="relative">{action}</div>}
        </div>
      </div>
    </article>
  );
}

/** Square dish photo with a sand placeholder when there is no photo. */
export function DishPhoto({
  src,
  alt,
  size,
  radius = 14,
}: {
  src: string | null;
  alt: string;
  size: number;
  radius?: number;
}) {
  return (
    <div
      className="relative shrink-0 overflow-hidden bg-sand"
      style={{ width: size, height: size, borderRadius: radius }}
    >
      {src ? (
        <Image src={src} alt={alt} fill sizes={`${size * 2}px`} className="object-cover" />
      ) : (
        <Utensils
          size={Math.round(size * 0.3)}
          strokeWidth={1.75}
          className="absolute inset-0 m-auto text-line-strong"
          aria-hidden
        />
      )}
    </div>
  );
}
