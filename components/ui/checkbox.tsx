import { Check } from "lucide-react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";

/**
 * Checkbox: 18 × 18, radius 5. Checked = forest fill + white check
 * (owner login "로그인 상태 유지", sign-up terms, admin "Trust this device").
 * Native input underneath, so it works in plain forms.
 */
export function Checkbox({
  label,
  className,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label: ReactNode }) {
  return (
    <label className={cx("inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-ink", className)}>
      <span className="relative inline-flex size-[18px] shrink-0">
        <input
          type="checkbox"
          className="peer size-[18px] cursor-pointer appearance-none rounded-[5px] border border-line-strong bg-surface transition checked:border-forest checked:bg-forest"
          {...rest}
        />
        <Check
          size={13}
          strokeWidth={3}
          className="pointer-events-none absolute inset-0 m-auto text-white opacity-0 peer-checked:opacity-100"
          aria-hidden
        />
      </span>
      {label}
    </label>
  );
}
