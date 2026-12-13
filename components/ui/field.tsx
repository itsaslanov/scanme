import type { LucideIcon } from "lucide-react";
import type {
  InputHTMLAttributes,
  ReactNode,
  Ref,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { ChevronDown } from "lucide-react";
import { cx } from "@/lib/cx";

/**
 * Input family (foundations.md → Components → Input).
 * Default: 1px line border. Focus: 1.5px terracotta (border + 0.5px ring so
 * nothing shifts). Invalid: danger border.
 */

// ── Field: label + control + hint/error ──────────────────────────────────

export function Field({
  label,
  hint,
  error,
  htmlFor,
  labelTone = "default",
  className,
  children,
}: {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  htmlFor?: string;
  /** "muted" = 12–13/500 muted labels (owner editor, restaurant info). */
  labelTone?: "default" | "muted";
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cx("flex flex-col", className)}>
      {label && (
        <label
          htmlFor={htmlFor}
          className={cx(
            "mb-2",
            labelTone === "default" ? "text-[13px] font-semibold text-ink" : "text-[13px] font-medium text-muted",
          )}
        >
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1.5 text-caption text-danger">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-caption text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

// ── Shell shared by input, select and textarea ──────────────────────────

export function controlShellClass({
  invalid,
  radius = "input",
  className,
}: {
  invalid?: boolean;
  radius?: "input" | "card-sm";
  className?: string;
}) {
  return cx(
    "flex w-full items-center gap-2.5 border bg-surface px-3.5 text-ink transition-[border-color,box-shadow]",
    radius === "input" ? "rounded-input" : "rounded-card-sm",
    invalid
      ? "border-danger"
      : "border-line focus-within:border-terracotta focus-within:shadow-[0_0_0_0.5px_var(--color-terracotta)]",
    className,
  );
}

const CONTROL =
  "min-w-0 flex-1 bg-transparent text-[15px] font-medium text-ink outline-none placeholder:text-muted";

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  ref?: Ref<HTMLInputElement>;
  icon?: LucideIcon;
  /** Non-icon leading content, e.g. the "₩" prefix on price fields. */
  leading?: ReactNode;
  /** Tints the leading icon, e.g. terracotta while searching. */
  iconClassName?: string;
  trailing?: ReactNode;
  invalid?: boolean;
  /** 48 default; 44 for owner/admin list search. */
  height?: 44 | 48;
  radius?: "input" | "card-sm";
  shellClassName?: string;
};

export function Input({
  icon: Icon,
  leading,
  iconClassName = "text-muted",
  trailing,
  invalid,
  height = 48,
  radius,
  shellClassName,
  className,
  ...rest
}: InputProps) {
  return (
    <div
      className={controlShellClass({ invalid, radius, className: shellClassName })}
      style={{ height }}
    >
      {Icon && <Icon size={18} strokeWidth={2} className={cx("shrink-0", iconClassName)} aria-hidden />}
      {leading}
      <input aria-invalid={invalid || undefined} className={cx(CONTROL, className)} {...rest} />
      {trailing}
    </div>
  );
}

export function Select({
  icon: Icon,
  invalid,
  height = 48,
  shellClassName,
  className,
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement> & {
  icon?: LucideIcon;
  invalid?: boolean;
  height?: 44 | 48;
  shellClassName?: string;
}) {
  return (
    <div className={cx(controlShellClass({ invalid, className: shellClassName }), "relative")} style={{ height }}>
      {Icon && <Icon size={18} strokeWidth={2} className="shrink-0 text-muted" aria-hidden />}
      <select className={cx(CONTROL, "h-full cursor-pointer appearance-none pr-7", className)} {...rest}>
        {children}
      </select>
      <ChevronDown
        size={18}
        strokeWidth={2}
        className="pointer-events-none absolute right-3.5 text-muted"
        aria-hidden
      />
    </div>
  );
}

export function Textarea({
  invalid,
  shellClassName,
  className,
  rows = 3,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean; shellClassName?: string }) {
  return (
    <div className={cx(controlShellClass({ invalid, className: shellClassName }), "items-start py-3")}>
      <textarea
        rows={rows}
        className={cx(CONTROL, "min-h-16 resize-y leading-relaxed", className)}
        {...rest}
      />
    </div>
  );
}
