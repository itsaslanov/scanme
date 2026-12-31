import Link from "next/link";
import { ArrowRight } from "lucide-react";

/**
 * Order bar (foundations.md → Patterns → Order bar). Floating cart summary
 * at the bottom of the guest menu, inside the 430 px column. The caller
 * hides it when the cart is empty.
 */
export function OrderBar({
  href,
  count,
  title,
  items,
  total,
}: {
  href: string;
  count: number;
  /** "View order" */
  title: string;
  /** "Burrito (2pc), Taco (2 pcs)" */
  items: string;
  /** Already formatted: "₩16,400" */
  total: string;
}) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[430px] px-4 pb-[max(16px,env(safe-area-inset-bottom))]">
      <Link
        href={href}
        className="pointer-events-auto flex h-16 items-center gap-3 rounded-card bg-forest px-4 py-3 text-white shadow-floating transition active:scale-[0.99]"
      >
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-input bg-cream text-[17px] font-extrabold text-ink tabular-nums">
          {count}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-base font-bold">{title}</span>
          <span className="truncate text-xs font-medium text-white/70">{items}</span>
        </span>
        <span className="text-lg font-extrabold tabular-nums">{total}</span>
        <ArrowRight size={20} strokeWidth={2.25} aria-hidden />
      </Link>
    </div>
  );
}
