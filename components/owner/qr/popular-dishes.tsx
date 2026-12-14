import { TrendingUp } from "lucide-react";
import { DietTag, PopularBadge } from "@/components/ui/badge";
import { DishPhoto } from "@/components/patterns/dish-row";
import type { PopularDish } from "@/lib/data/analytics";
import { formatNumber } from "@/lib/format";
import { cx } from "@/lib/cx";
import { useOwnerI18n } from "@/components/owner/i18n";

/**
 * "인기 메뉴" card on the QR page (not in Figma; follows the page's card style).
 * The owner's most popular dishes over the last 30 days, ranked by how often
 * guests added them to their order; dish views break ties and are shown too.
 */
export function PopularDishesCard({ dishes, badgeIds }: { dishes: PopularDish[]; badgeIds: string[] }) {
  const { t } = useOwnerI18n();
  return (
    <section className="rounded-card border border-line bg-surface p-6">
      <h2 className="text-lg font-bold text-ink">{t("popular.title")}</h2>
      <p className="mt-1 text-[13px] font-medium text-muted">{t("popular.subtitle")}</p>

      {dishes.length === 0 ? (
        <p className="mt-5 flex items-center gap-2 rounded-input bg-sand px-4 py-3 text-sm font-medium text-muted">
          <TrendingUp size={16} strokeWidth={2} className="shrink-0" aria-hidden />
          {t("popular.empty")}
        </p>
      ) : (
        <ol className="mt-3 divide-y divide-line">
          {dishes.map((d, i) => (
            <li key={d.id} className="flex items-center gap-3 py-3">
              <span
                className={cx(
                  "w-5 shrink-0 text-center text-[15px] font-extrabold tabular-nums",
                  i === 0 ? "text-terracotta" : "text-muted",
                )}
              >
                {i + 1}
              </span>
              <DishPhoto src={d.photoUrl} alt="" size={40} radius={10} />
              <span className={cx("flex min-w-0 flex-1 items-center gap-1.5", !d.isAvailable && "opacity-60")}>
                <span className="truncate text-[15px] font-bold text-ink">{d.name}</span>
                {badgeIds.includes(d.id) && <PopularBadge>{t("common.popular")}</PopularBadge>}
                {!d.isAvailable && (
                  <DietTag kind="sold-out" size="sm">
                    {t("common.soldOut")}
                  </DietTag>
                )}
              </span>
              <span className="shrink-0 text-right">
                <span className="block text-[15px] font-extrabold text-ink tabular-nums">{t("popular.adds", { n: formatNumber(d.adds) })}</span>
                <span className="block text-xs font-medium text-muted tabular-nums">{t("popular.views", { n: formatNumber(d.views) })}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
