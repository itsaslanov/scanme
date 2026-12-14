import { Star, TrendingUp } from "lucide-react";
import type { ReactNode } from "react";
import type { DietTag as DietTagKind } from "@/lib/domain/types";
import { cx } from "@/lib/cx";

/**
 * Pills: Status badge, Diet tag, Chef's pick badge (foundations.md →
 * Components / Patterns). Labels are passed in, so the same component
 * renders "Pork" for guests and "돼지고기" in the owner panel.
 */

export type Tone = "success" | "warning" | "danger" | "neutral" | "ink" | "cream";

const TONE: Record<Tone, { pill: string; dot: string }> = {
  success: { pill: "bg-success-soft text-success", dot: "bg-success" },
  warning: { pill: "bg-warning-soft text-warning", dot: "bg-warning" },
  danger: { pill: "bg-danger-soft text-danger", dot: "bg-danger" },
  neutral: { pill: "bg-sand text-muted", dot: "bg-muted" },
  ink: { pill: "bg-ink text-white", dot: "bg-white" },
  cream: { pill: "bg-cream text-ink", dot: "bg-ink" },
};

function Pill({
  tone,
  dot,
  className,
  children,
}: {
  tone: Tone;
  dot: boolean;
  className: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        "inline-flex shrink-0 items-center gap-[5px] rounded-pill whitespace-nowrap",
        TONE[tone].pill,
        className,
      )}
    >
      {dot && <span aria-hidden className={cx("size-1.5 rounded-pill", TONE[tone].dot)} />}
      {children}
    </span>
  );
}

/** Status badge: "Active", "No menu yet", "Suspended", "Open now", "영업 중". Height 22, 11/700. */
export function StatusBadge({
  tone,
  dot = true,
  children,
}: {
  tone: Extract<Tone, "success" | "warning" | "danger" | "cream">;
  dot?: boolean;
  children: ReactNode;
}) {
  return (
    <Pill tone={tone} dot={dot} className="h-[22px] px-2 text-[11px] font-bold">
      {children}
    </Pill>
  );
}

/** Tag colour per diet tag. "spicy" and "sold-out" are derived, not stored tags. */
export type TagKind = DietTagKind | "spicy" | "sold-out";

export const TAG_TONE: Record<TagKind, Tone> = {
  pork: "warning",
  spicy: "danger",
  vegetarian: "success",
  chicken: "neutral",
  beef: "neutral",
  seafood: "neutral",
  "sold-out": "ink",
};

/** Diet tag. md = guest cards (22, 12/600), sm = owner dish list (20, 11/600). */
export function DietTag({
  kind,
  size = "md",
  children,
}: {
  kind: TagKind;
  size?: "md" | "sm";
  children: ReactNode;
}) {
  const tone = TAG_TONE[kind];
  return (
    <Pill
      tone={tone}
      dot={tone !== "ink"}
      className={cx(
        "px-2 font-semibold",
        size === "md" ? "h-[22px] text-xs" : "h-5 text-[11px]",
      )}
    >
      {children}
    </Pill>
  );
}

/** "★ Chef's pick": owner-marked signature dish. */
export function ChefsPickBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-[22px] shrink-0 items-center gap-1 rounded-pill border border-terracotta/35 bg-danger-soft/60 px-2 text-xs font-bold whitespace-nowrap text-terracotta">
      <Star size={11} strokeWidth={2} fill="currentColor" aria-hidden />
      {children}
    </span>
  );
}

/**
 * "인기" / "Popular": a dish guests add to their order most (lib/data/analytics.ts
 * → popularDishes). Data-based, unlike Chef's pick, so it uses the success tone
 * of the editor's "인기 배지" note. Sizes match the diet tags: sm = owner dish
 * list (20, 11/700), md = guest cards and dish detail (22, 12/700).
 */
export function PopularBadge({ size = "sm", children }: { size?: "sm" | "md"; children: ReactNode }) {
  return (
    <span
      className={cx(
        "inline-flex shrink-0 items-center gap-1 rounded-pill bg-success-soft px-2 font-bold whitespace-nowrap text-success",
        size === "md" ? "h-[22px] text-xs" : "h-5 text-[11px]",
      )}
    >
      <TrendingUp size={size === "md" ? 12 : 11} strokeWidth={2.5} aria-hidden />
      {children}
    </span>
  );
}

/** Count pill on nav items and filter chips ("24", "3 new"). */
export function CountBadge({
  tone = "terracotta",
  children,
}: {
  tone?: "terracotta" | "sand" | "inverse";
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-pill px-[7px] text-[11px] font-bold",
        tone === "terracotta" && "bg-terracotta text-white",
        tone === "sand" && "bg-sand text-muted",
        tone === "inverse" && "bg-white/15 text-white",
      )}
    >
      {children}
    </span>
  );
}
