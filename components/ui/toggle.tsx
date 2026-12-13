"use client";

import { cx } from "@/lib/cx";

/**
 * Toggle (foundations.md → Components → Toggle). Track 36 × 20, knob 16.
 * On = success, off = line-strong. Controlled; pass `name` to also submit
 * the value with a form ("on" when checked).
 */
export function Toggle({
  checked,
  onCheckedChange,
  label,
  disabled,
  name,
  className,
}: {
  checked: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Accessible name; visible labels sit next to the toggle in the layout. */
  label: string;
  disabled?: boolean;
  name?: string;
  className?: string;
}) {
  return (
    <>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onCheckedChange?.(!checked)}
        className={cx(
          "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-pill transition-colors",
          "disabled:cursor-not-allowed disabled:opacity-50",
          checked ? "bg-success" : "bg-line-strong",
          className,
        )}
      >
        <span
          aria-hidden
          className={cx(
            "absolute top-0.5 left-0.5 size-4 rounded-pill bg-white shadow-knob transition-transform",
            checked && "translate-x-4",
          )}
        />
      </button>
      {name && checked && <input type="hidden" name={name} value="on" />}
    </>
  );
}
