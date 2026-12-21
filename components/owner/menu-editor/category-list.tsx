"use client";

import { GripVertical, Plus } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "@/components/ui/toast";
import type { OwnerCategory } from "@/lib/data/owner";
import { createCategory } from "@/lib/data/owner-actions";
import { cx } from "@/lib/cx";
import { moveId, useDragOrder } from "./use-drag-order";
import { useOwnerI18n } from "@/components/owner/i18n";

/** Column 1: Categories card. Click filters the list; drag reorders; + adds. */
export function CategoryList({
  categories,
  totalCount,
  countFor,
  selected,
  onSelect,
  onReorder,
}: {
  categories: OwnerCategory[];
  totalCount: number;
  countFor: (categoryId: string) => number;
  selected: string;
  onSelect: (id: string) => void;
  onReorder: (ids: string[]) => void;
}) {
  const { t } = useOwnerI18n();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [pending, startTransition] = useTransition();
  const ids = categories.map((c) => c.id);
  const { rowProps, over, dragging } = useDragOrder((from, to) => onReorder(moveId(ids, from, to)));

  const submit = () =>
    startTransition(async () => {
      const r = await createCategory(name);
      if (!r.ok) return toast(r.error, "error");
      setName("");
      setAdding(false);
      onSelect(r.data.id);
      if (r.notice) toast(r.notice, "notice");
      else toast(t("cat.added"));
    });

  const row = (id: string, label: string, count: number, draggable: boolean) => {
    const active = selected === id;
    return (
      <li
        key={id}
        {...rowProps(id, draggable)}
        className={cx(
          "rounded-[10px] transition",
          over === id && "ring-2 ring-terracotta/40",
          dragging === id && "opacity-40",
        )}
      >
        <button
          type="button"
          onClick={() => onSelect(id)}
          aria-current={active || undefined}
          className={cx(
            "flex h-10 w-full items-center gap-2 rounded-[10px] px-2.5 text-left text-[15px] transition",
            active ? "bg-selected font-bold text-terracotta" : "font-medium text-ink hover:bg-background",
          )}
        >
          <GripVertical
            size={14}
            strokeWidth={2}
            aria-hidden
            className={cx("shrink-0", draggable ? "cursor-grab text-line-strong" : "invisible")}
          />
          <span className="min-w-0 flex-1 truncate">{label}</span>
          <span className={cx("text-[13px] font-medium", active ? "text-terracotta" : "text-muted")}>{count}</span>
        </button>
      </li>
    );
  };

  return (
    <section className="w-[220px] shrink-0 rounded-card border border-line bg-surface p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-ink">{t("cat.title")}</h2>
        <button
          type="button"
          onClick={() => setAdding(true)}
          aria-label={t("cat.add")}
          title={t("cat.add")}
          className="inline-flex size-7 items-center justify-center rounded-small bg-sand text-ink transition hover:brightness-95"
        >
          <Plus size={16} strokeWidth={2.25} aria-hidden />
        </button>
      </div>
      <ul className="mt-3 space-y-0.5">
        {row("all", t("cat.all"), totalCount, false)}
        {categories.map((c) => row(c.id, c.name, countFor(c.id), true))}
      </ul>
      {adding && (
        <form
          className="mt-2"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <input
            autoFocus
            value={name}
            disabled={pending}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && (setAdding(false), setName(""))}
            onBlur={() => !name.trim() && setAdding(false)}
            maxLength={30}
            placeholder={t("cat.newPlaceholder")}
            aria-label={t("cat.newPlaceholder")}
            className="h-10 w-full rounded-[10px] border border-terracotta bg-surface px-2.5 text-[15px] font-medium text-ink outline-none placeholder:text-muted"
          />
        </form>
      )}
    </section>
  );
}
