import { Flame } from "lucide-react";
import type { ReactNode } from "react";
import type { SpiceLevel } from "@/lib/domain/types";
import { cx } from "@/lib/cx";

/**
 * Segmented control (foundations.md → Components → Segmented control).
 * Owner spice picker; also the admin range switch with `tone="ink"`.
 */
export function SegmentedControl<V extends string | number>({
  options,
  value,
  onChange,
  label,
  tone = "surface",
  className,
}: {
  options: { value: V; label: ReactNode }[];
  value: V;
  onChange: (value: V) => void;
  /** Accessible name for the group. */
  label: string;
  /** surface = selected segment is white on sand (spice); ink = dark selected on white (admin range). */
  tone?: "surface" | "ink";
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cx(
        "flex rounded-input p-1",
        tone === "surface" ? "h-10 bg-sand" : "h-11 border border-line bg-surface",
        className,
      )}
    >
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(o.value)}
            className={cx(
              "inline-flex flex-1 items-center justify-center gap-1 rounded-[10px] px-3 text-sm whitespace-nowrap transition",
              selected
                ? tone === "surface"
                  ? "bg-surface font-bold text-ink shadow-card"
                  : "bg-ink font-bold text-white"
                : tone === "surface"
                  ? "font-medium text-muted hover:text-ink"
                  : "font-medium text-ink",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Filled flames for a spice level (segmented labels use 12 px). */
export function Flames({ count, size = 12 }: { count: number; size?: number }) {
  return (
    <span aria-hidden className="inline-flex text-danger">
      {Array.from({ length: count }, (_, i) => (
        <Flame key={i} size={size} strokeWidth={2} fill="currentColor" />
      ))}
    </span>
  );
}

/**
 * Spice meter on dish detail: 3 flames, filled danger up to the level,
 * outlined line-strong for the rest.
 */
export function SpiceMeter({ level, size = 18 }: { level: SpiceLevel; size?: number }) {
  return (
    <span aria-hidden className="inline-flex gap-1">
      {[1, 2, 3].map((n) => (
        <Flame
          key={n}
          size={size}
          strokeWidth={2}
          className={n <= level ? "text-danger" : "text-line-strong"}
          fill={n <= level ? "currentColor" : "none"}
        />
      ))}
    </span>
  );
}
