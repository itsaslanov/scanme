import { Utensils } from "lucide-react";
import { cx } from "@/lib/cx";

/**
 * Logo mark (foundations.md → Icons → Logo mark): white Utensils on
 * terracotta. Circle in the guest and owner apps, rounded square in admin.
 */
export function LogoMark({
  size = 34,
  shape = "circle",
  className,
}: {
  size?: number;
  shape?: "circle" | "square";
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cx(
        "inline-flex shrink-0 items-center justify-center bg-terracotta text-white",
        shape === "circle" ? "rounded-pill" : size >= 44 ? "rounded-input" : "rounded-[10px]",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <Utensils size={Math.round(size * 0.48)} strokeWidth={2.25} />
    </span>
  );
}

/** Logo mark + "Oaziz Menu" wordmark. */
export function Logo({
  size = 34,
  shape = "circle",
  textClassName = "text-[19px] font-bold tracking-[-0.02em] text-white",
}: {
  size?: number;
  shape?: "circle" | "square";
  textClassName?: string;
}) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark size={size} shape={shape} />
      <span className={textClassName}>Oaziz Menu</span>
    </span>
  );
}
