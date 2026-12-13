import type { LucideIcon } from "lucide-react";
import type { ButtonHTMLAttributes, Ref } from "react";
import { cx } from "@/lib/cx";

/**
 * Round icon-only button. Used for back (44, bordered), sheet close (40,
 * surface), panel close (32, sand), clear search (28, sand).
 * `label` is required: it is the accessible name.
 */

type Tone = "outline" | "surface" | "sand";

const TONE: Record<Tone, string> = {
  outline: "border border-line bg-surface text-ink hover:bg-sand",
  surface: "bg-surface text-ink shadow-card hover:bg-sand",
  sand: "bg-sand text-ink hover:brightness-95",
};

export function IconButton({
  icon: Icon,
  label,
  size = 44,
  iconSize,
  tone = "outline",
  className,
  type = "button",
  ref,
  ...rest
}: {
  ref?: Ref<HTMLButtonElement>;
  icon: LucideIcon;
  label: string;
  /** Diameter in px. */
  size?: 28 | 32 | 40 | 44;
  iconSize?: number;
  tone?: Tone;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cx(
        "inline-flex shrink-0 items-center justify-center rounded-pill transition",
        TONE[tone],
        className,
      )}
      style={{ width: size, height: size }}
      {...rest}
    >
      <Icon size={iconSize ?? (size >= 40 ? 20 : 16)} strokeWidth={2.25} aria-hidden />
    </button>
  );
}
