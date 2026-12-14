"use client";

import { Eye, Plus } from "lucide-react";
import { useMemo, useOptimistic, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { PageHeader } from "@/components/owner/page-header";
import type { OwnerCategory } from "@/lib/data/owner";
import { reorderCategories, reorderDishes, setDishAvailability } from "@/lib/data/owner-actions";
import type { Dish } from "@/lib/domain/types";
import { useNow } from "@/lib/client/use-now";
import { savedAgo } from "@/lib/i18n/owner";
import { useOwnerI18n } from "@/components/owner/i18n";
import { CategoryList } from "./category-list";
import { DishEditor } from "./dish-editor";
import { DishList } from "./dish-list";

/** B · Menu editor (owner-panel.md → B): categories · dish list · edit panel. */

type Selection = { kind: "dish"; id: string } | { kind: "new" } | null;

type Optimistic =
  | { type: "availability"; id: string; value: boolean }
  | { type: "dishOrder"; categoryId: string; ids: string[] };

export function MenuEditor({
  categories: serverCategories,
  dishes: serverDishes,
  menuUpdatedAt,
  guestUrl,
  menuLanguageName,
  popularIds,
}: {
  categories: OwnerCategory[];
  dishes: Dish[];
  menuUpdatedAt: string;
  guestUrl: string;
  /** "한국어": the language the owner writes in. */
  menuLanguageName: string;
  /** Dishes with the "인기" badge, from guest activity (lib/data/analytics.ts). */
  popularIds: string[];
}) {
  const [, startTransition] = useTransition();
  const { t } = useOwnerI18n();
  const popular = useMemo(() => new Set(popularIds), [popularIds]);

  // Optimistic sold-out switches and drag reorders; the server re-render replaces them.
  const [dishes, applyDishes] = useOptimistic(serverDishes, (state: Dish[], action: Optimistic) => {
    if (action.type === "availability") {
      return state.map((d) => (d.id === action.id ? { ...d, isAvailable: action.value } : d));
    }
    const rank = new Map(action.ids.map((id, i) => [id, i]));
    return state.map((d) => (rank.has(d.id) ? { ...d, sortOrder: rank.get(d.id)! } : d));
  });
  const [categories, applyCategories] = useOptimistic(
    serverCategories,
    (state: OwnerCategory[], ids: string[]) =>
      ids.map((id, i) => ({ ...state.find((c) => c.id === id)!, sortOrder: i })),
  );

  const [filter, setFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [selection, setSelection] = useState<Selection>(() =>
    serverDishes[0] ? { kind: "dish", id: serverDishes[0].id } : { kind: "new" },
  );

  const catOrder = useMemo(() => new Map(categories.map((c, i) => [c.id, i])), [categories]);
  const visibleDishes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dishes
      .filter((d) => filter === "all" || d.categoryId === filter)
      .filter((d) => !q || d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q))
      .sort(
        (a, b) =>
          (catOrder.get(a.categoryId) ?? 0) - (catOrder.get(b.categoryId) ?? 0) || a.sortOrder - b.sortOrder,
      );
  }, [dishes, filter, query, catOrder]);

  const selectedDish = selection?.kind === "dish" ? dishes.find((d) => d.id === selection.id) : undefined;
  const signatureCount = dishes.filter((d) => d.isSignature).length;

  const report = (r: { ok: boolean; error?: string }) => {
    if (!r.ok) toast(r.error ?? t("common.saveFailed"), "error");
  };

  const onToggle = (id: string, value: boolean) =>
    startTransition(async () => {
      applyDishes({ type: "availability", id, value });
      report(await setDishAvailability(id, value));
    });

  const onReorderDishes = (categoryId: string, ids: string[]) =>
    startTransition(async () => {
      applyDishes({ type: "dishOrder", categoryId, ids });
      report(await reorderDishes(categoryId, ids));
    });

  const onReorderCategories = (ids: string[]) =>
    startTransition(async () => {
      applyCategories(ids);
      report(await reorderCategories(ids));
    });

  return (
    <>
      <PageHeader
        title={t("menu.title")}
        subtitle={
          <>
            {t("menu.summary", { dishes: dishes.length, categories: categories.length, signature: signatureCount })}
            <SavedAgo iso={menuUpdatedAt} />
          </>
        }
        actions={
          <>
            <Button href={guestUrl} external variant="secondary" icon={Eye}>
              {t("menu.preview")}
            </Button>
            <Button icon={Plus} onClick={() => setSelection({ kind: "new" })}>
              {t("menu.add")}
            </Button>
          </>
        }
      />

      <div className="flex items-start gap-5">
        <CategoryList
          categories={categories}
          totalCount={dishes.length}
          countFor={(id) => dishes.filter((d) => d.categoryId === id).length}
          selected={filter}
          onSelect={setFilter}
          onReorder={onReorderCategories}
        />
        <DishList
          dishes={visibleDishes}
          query={query}
          onQueryChange={setQuery}
          selectedId={selection?.kind === "dish" ? selection.id : null}
          onSelect={(id) => setSelection({ kind: "dish", id })}
          onToggleAvailable={onToggle}
          onReorder={onReorderDishes}
          popular={popular}
        />
        {selection && (selection.kind === "new" || selectedDish) && (
          <DishEditor
            // Fresh form state per dish.
            key={selection.kind === "new" ? "new" : selection.id}
            dish={selectedDish ?? null}
            categories={categories}
            defaultCategoryId={filter !== "all" ? filter : categories[0]?.id}
            menuLanguageName={menuLanguageName}
            onClose={() => setSelection(null)}
            onSaved={(id) => setSelection({ kind: "dish", id })}
            onDeleted={() => {
              const deletedId = selection.kind === "dish" ? selection.id : null;
              const next = visibleDishes.find((d) => d.id !== deletedId);
              setSelection(next ? { kind: "dish", id: next.id } : null);
            }}
          />
        )}
      </div>
    </>
  );
}

function SavedAgo({ iso }: { iso: string }) {
  const now = useNow();
  const { t } = useOwnerI18n();
  if (!now) return null;
  return <> · {savedAgo(t, iso, now)}</>;
}
