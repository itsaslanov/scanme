import { Check } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";

/**
 * Chip: pill buttons used for filters ("All", "Vegetarian"), browse
 * categories, ingredient lists and the owner's diet / allergen pickers.
 *
 * - md: 36 high, 14/600 (guest filters, browse chips)
 * - sm: 30 high, 13/500 (owner editor pickers)
 *
 * Selected look depends on where it is used:
 * - forest  → guest filter chips (solid forest, white text)
 * - warning → owner diet picker (warning-soft + ✓)
 * - danger  → owner allergen picker (danger-soft + ✓)
 */

type SelectedTone = "forest" | "warning" | "danger";

const SELECTED: Record<SelectedTone, string> = {
  forest: "border-forest bg-forest text-white",
  warning: "border-warning/40 bg-warning-soft font-bold text-warning",
  danger: "border-danger/40 bg-danger-soft font-bold text-danger",
};

export function Chip({
  selected = false,
  selectedTone = "forest",
  size = "md",
  leading,
  className,
  children,
  type = "button",
  ...rest
}: {
  selected?: boolean;
  selectedTone?: SelectedTone;
  size?: "md" | "sm";
  /** Icon or dot before the label. Owner pickers show ✓ automatically when selected. */
  leading?: ReactNode;
  children: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">) {
  const showCheck = selected && selectedTone !== "forest";
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cx(
        "inline-flex shrink-0 items-center gap-1.5 rounded-pill border whitespace-nowrap transition",
        size === "md" ? "h-9 px-3.5 text-sm font-semibold" : "h-[30px] px-3 text-[13px] font-medium",
        selected ? SELECTED[selectedTone] : "border-line bg-surface text-ink hover:bg-sand",
        className,
      )}
      {...rest}
    >
      {showCheck ? <Check size={13} strokeWidth={2.75} aria-hidden /> : leading}
      {children}
    </button>
  );
}

/** Small coloured dot used as a chip's leading mark ("No pork", "Not spicy"). */
export function Dot({ className }: { className: string }) {
  return <span aria-hidden className={cx("size-1.5 shrink-0 rounded-pill", className)} />;
}

/**
 * Static (non-interactive) chip for "What's inside" on dish detail.
 * Plain ingredients: surface + line. Diet-tagged: soft tone, dot, no border.
 */
export function IngredientChip({
  tone,
  children,
}: {
  tone?: "warning" | "danger" | "success" | "neutral";
  children: ReactNode;
}) {
  const tones = {
    warning: "bg-warning-soft text-warning",
    danger: "bg-danger-soft text-danger",
    success: "bg-success-soft text-success",
    neutral: "bg-sand text-muted",
  } as const;
  const dots = {
    warning: "bg-warning",
    danger: "bg-danger",
    success: "bg-success",
    neutral: "bg-muted",
  } as const;
  return (
    <span
      className={cx(
        "inline-flex h-9 items-center gap-1.5 rounded-pill px-3.5 text-[15px] font-medium",
        tone ? tones[tone] : "border border-line bg-surface text-ink",
      )}
    >
      {tone && <Dot className={dots[tone]} />}
      {children}
    </span>
  );
}
