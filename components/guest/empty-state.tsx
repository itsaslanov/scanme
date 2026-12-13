import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

/**
 * Centered empty / status state used by 07 No results, 08 Menu unavailable,
 * 09 Back soon and "Your order is empty": 88 circle icon, Heading 2, body.
 */
export function EmptyState({
  icon: Icon,
  iconClassName = "bg-sand text-muted",
  iconSize = 36,
  title,
  body,
  className,
  children,
}: {
  icon: LucideIcon;
  /** Circle background + icon colour. */
  iconClassName?: string;
  iconSize?: number;
  title: string;
  body?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cx("flex flex-col items-center px-6 text-center", className ?? "pt-20")}>
      <span className={cx("inline-flex size-[88px] items-center justify-center rounded-pill", iconClassName)}>
        <Icon size={iconSize} strokeWidth={1.75} aria-hidden />
      </span>
      <h2 className="mt-5 text-h2 text-ink">{title}</h2>
      {body && <p className="mt-2.5 max-w-[300px] text-body text-muted">{body}</p>}
      {children}
    </div>
  );
}
