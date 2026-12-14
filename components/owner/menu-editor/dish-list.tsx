"use client";

import { GripVertical, Search, Star } from "lucide-react";
import { DietTag, PopularBadge } from "@/components/ui/badge";
import { Input } from "@/components/ui/field";
import { Toggle } from "@/components/ui/toggle";
import { DishPhoto } from "@/components/patterns/dish-row";
import type { Dish } from "@/lib/domain/types";
import { formatWon } from "@/lib/format";
import { useOwnerI18n } from "@/components/owner/i18n";
import { cx } from "@/lib/cx";
import { moveId, useDragOrder } from "./use-drag-order";

/** Column 2: searchable dish list with sold-out switches and drag reorder (within a category). */
export function DishList({
  dishes,
  query,
  onQueryChange,
  selectedId,
  onSelect,
  onToggleAvailable,
  onReorder,
  popular,
}: {
  dishes: Dish[];
  query: string;
  onQueryChange: (q: string) => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggleAvailable: (id: string, value: boolean) => void;
  onReorder: (categoryId: string, ids: string[]) => void;
  /** Dishes with the data-based "인기" badge. */
  popular: ReadonlySet<string>;
}) {
  const { t } = useOwnerI18n();
  const { rowProps, over, dragging } = useDragOrder((from, to) => {
    const a = dishes.find((d) => d.id === from);
    const b = dishes.find((d) => d.id === to);
    if (!a || !b || a.categoryId !== b.categoryId) return; // reorder within a category only
    const ids = dishes.filter((d) => d.categoryId === a.categoryId).map((d) => d.id);
    onReorder(a.categoryId, moveId(ids, from, to));
  });
  // Search results are a filtered view; reordering them would be confusing.
  const canDrag = !query.trim();

  return (
    <section className="min-w-0 flex-1">
      <Input
        height={44}
        icon={Search}
        type="search"
        placeholder={t("list.search")}
        aria-label={t("list.search")}
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />
      <ul className="mt-3 overflow-hidden rounded-card-sm border border-line bg-surface p-1">
        {dishes.length === 0 && (
          <li className="px-4 py-10 text-center text-sm font-medium text-muted">
            {query ? t("list.noResults") : t("list.empty")}
          </li>
        )}
        {dishes.map((d, i) => {
          const selected = d.id === selectedId;
          const prevSelected = dishes[i - 1]?.id === selectedId;
          return (
            <li
              key={d.id}
              {...rowProps(d.id, canDrag)}
              className={cx(
                "relative",
                i > 0 && !selected && !prevSelected && "border-t border-line",
                over === d.id && "ring-2 ring-terracotta/40 ring-inset",
                dragging === d.id && "opacity-40",
              )}
            >
              <div
                className={cx(
                  "flex min-h-[74px] items-center gap-3 px-3.5 py-3 transition",
                  selected ? "rounded-[14px] border-[1.5px] border-terracotta bg-selected" : "border-[1.5px] border-transparent",
                )}
              >
                <GripVertical
                  size={14}
                  strokeWidth={2}
                  aria-hidden
                  className={cx("shrink-0 text-muted/50", canDrag && "cursor-grab")}
                />
                <button
                  type="button"
                  onClick={() => onSelect(d.id)}
                  aria-current={selected || undefined}
                  className={cx("flex min-w-0 flex-1 items-center gap-3 text-left", !d.isAvailable && "opacity-50")}
                >
                  <DishPhoto src={d.photoUrl} alt="" size={48} radius={10} />
                  <span className="min-w-0">
                    <span className="flex items-center gap-1 text-[15px] font-bold text-ink">
                      <span className="truncate">{d.name}</span>
                      {d.isSignature && (
                        <Star size={13} strokeWidth={2} fill="currentColor" className="shrink-0 text-terracotta" aria-label={t("list.signature")} />
                      )}
                    </span>
                    <span className="mt-1 flex flex-wrap gap-1.5">
                      {popular.has(d.id) && <PopularBadge>{t("common.popular")}</PopularBadge>}
                      {d.dietTags.map((tag) => (
                        <DietTag key={tag} kind={tag} size="sm">
                          {t(`diet.${tag}`)}
                        </DietTag>
                      ))}
                      {d.spiceLevel > 0 && (
                        <DietTag kind="spicy" size="sm">
                          {t("common.spicy")}
                        </DietTag>
                      )}
                      {!d.isAvailable && (
                        <DietTag kind="sold-out" size="sm">
                          {t("common.soldOut")}
                        </DietTag>
                      )}
                    </span>
                  </span>
                </button>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <span className="text-[15px] font-extrabold text-ink tabular-nums">{formatWon(d.price)}</span>
                  <Toggle
                    checked={d.isAvailable}
                    onCheckedChange={(v) => onToggleAvailable(d.id, v)}
                    label={t("list.onSale", { name: d.name })}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-muted">
        <GripVertical size={12} strokeWidth={2} aria-hidden />
        {t("list.hint")}
      </p>
    </section>
  );
}
