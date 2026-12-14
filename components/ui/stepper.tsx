import { Minus, Plus } from "lucide-react";
import { cx } from "@/lib/cx";

/**
 * Quantity stepper (foundations.md → Components → Quantity stepper).
 * sm: menu cards + order list (36 pill). lg: dish detail bottom bar (56).
 * Presentational: the caller owns the number (usually useCart).
 */
export function QuantityStepper({
  value,
  onDecrement,
  onIncrement,
  size = "sm",
  min = 0,
  max = 99,
  decrementLabel = "Remove one",
  incrementLabel = "Add one",
}: {
  value: number;
  onDecrement: () => void;
  onIncrement: () => void;
  size?: "sm" | "lg";
  /** At or below this the minus is disabled (dish sheet: 1, so it can't reach 0). */
  min?: number;
  max?: number;
  decrementLabel?: string;
  incrementLabel?: string;
}) {
  const lg = size === "lg";
  const btn = cx(
    "inline-flex shrink-0 items-center justify-center transition active:scale-95",
    lg ? "size-11 rounded-input" : "size-7 rounded-pill",
  );
  return (
    <div
      className={cx(
        "inline-flex shrink-0 items-center bg-sand",
        lg ? "h-14 gap-1 rounded-card-sm p-1.5" : "h-9 rounded-pill p-1",
      )}
    >
      <button
        type="button"
        onClick={onDecrement}
        disabled={value <= min}
        aria-label={decrementLabel}
        className={cx(btn, "bg-surface text-ink disabled:text-muted/40 disabled:active:scale-100")}
      >
        <Minus size={lg ? 20 : 16} strokeWidth={2.5} aria-hidden />
      </button>
      <span
        aria-live="polite"
        className={cx(
          "text-center font-bold text-ink tabular-nums",
          lg ? "w-8 text-[17px]" : "w-6 text-[15px]",
        )}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={onIncrement}
        disabled={value >= max}
        aria-label={incrementLabel}
        className={cx(btn, "bg-terracotta text-white disabled:opacity-50")}
      >
        <Plus size={lg ? 20 : 16} strokeWidth={2.5} aria-hidden />
      </button>
    </div>
  );
}

/** Quantity 0 on a menu card: just the 32 px terracotta plus. */
export function AddButton({ onClick, label = "Add" }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-pill bg-terracotta text-white transition hover:brightness-95 active:scale-95"
    >
      <Plus size={18} strokeWidth={2.5} aria-hidden />
    </button>
  );
}
