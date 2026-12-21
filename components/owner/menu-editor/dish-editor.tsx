"use client";

import Image from "next/image";
import { Camera, Globe, Info, Star, Utensils, X } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Flames, SegmentedControl } from "@/components/ui/segmented";
import { Toggle } from "@/components/ui/toggle";
import { toast } from "@/components/ui/toast";
import type { OwnerCategory } from "@/lib/data/owner";
import { deleteDish, saveDish, setDishPhoto } from "@/lib/data/owner-actions";
import { ALLERGENS, DIET_TAGS, type Allergen, type DietTag, type Dish, type SpiceLevel } from "@/lib/domain/types";
import { fileToJpegDataUrl } from "@/lib/client/resize-image";
import { useOwnerI18n } from "@/components/owner/i18n";

/** Column 3: "메뉴 수정" panel (owner-panel.md → B → Column 3). `dish` null = new dish. */
export function DishEditor({
  dish,
  categories,
  defaultCategoryId,
  menuLanguageName,
  onClose,
  onSaved,
  onDeleted,
}: {
  dish: Dish | null;
  categories: OwnerCategory[];
  defaultCategoryId?: string;
  menuLanguageName: string;
  onClose: () => void;
  onSaved: (id: string) => void;
  onDeleted: () => void;
}) {
  const { t } = useOwnerI18n();
  const [name, setName] = useState(dish?.name ?? "");
  const [price, setPrice] = useState(dish ? String(dish.price) : "");
  const [categoryId, setCategoryId] = useState(dish?.categoryId ?? defaultCategoryId ?? "");
  const [isSignature, setIsSignature] = useState(dish?.isSignature ?? false);
  const [description, setDescription] = useState(dish?.description ?? "");
  const [spice, setSpice] = useState<SpiceLevel>(dish?.spiceLevel ?? 0);
  const [diet, setDiet] = useState<Set<DietTag>>(new Set(dish?.dietTags));
  const [allergens, setAllergens] = useState<Set<Allergen>>(new Set(dish?.allergens));
  const [photo, setPhoto] = useState<string | null>(dish?.photoUrl ?? null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  const toggleIn = <T,>(set: Set<T>, v: T) => {
    const next = new Set(set);
    if (next.has(v)) next.delete(v);
    else next.add(v);
    return next;
  };

  const onPickPhoto = async (file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await fileToJpegDataUrl(file);
      setPhoto(dataUrl);
      if (dish) {
        startTransition(async () => {
          const r = await setDishPhoto(dish.id, dataUrl);
          toast(r.ok ? t("dish.photoChanged") : r.error, r.ok ? "success" : "error");
        });
      }
    } catch {
      toast(t("dish.photoUnreadable"), "error");
    }
  };

  const save = () =>
    startTransition(async () => {
      setError(null);
      const r = await saveDish(dish?.id ?? null, {
        name,
        description,
        price: Number(price || "NaN"),
        categoryId,
        isSignature,
        spiceLevel: spice,
        dietTags: [...diet],
        allergens: [...allergens],
      });
      if (!r.ok) {
        setError(r.error);
        return;
      }
      // New dish: attach the photo picked before it existed.
      if (!dish && photo) await setDishPhoto(r.data.id, photo);
      if (r.notice) toast(r.notice, "notice");
      else toast(t("common.saved"));
      onSaved(r.data.id);
    });

  const remove = () =>
    startTransition(async () => {
      if (!dish) return;
      const r = await deleteDish(dish.id);
      setConfirmDelete(false);
      if (!r.ok) return toast(r.error, "error");
      toast(t("dish.deleted"));
      onDeleted();
    });

  return (
    <section
      aria-label={dish ? t("dish.edit") : t("dish.new")}
      className="sticky top-7 flex max-h-[calc(100dvh-148px)] w-[400px] shrink-0 flex-col overflow-hidden rounded-card border border-line bg-surface"
    >
      <div className="flex-1 overflow-y-auto p-5">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold text-ink">{dish ? t("dish.edit") : t("dish.new")}</h2>
          <span className="inline-flex h-[22px] items-center gap-1 rounded-pill bg-sand px-2 text-[11px] font-semibold text-muted">
            <Globe size={12} strokeWidth={2} aria-hidden />
            {menuLanguageName}
          </span>
          <IconButton icon={X} label={t("common.close")} size={32} tone="sand" onClick={onClose} className="ml-auto" />
        </div>

        {/* Photo + name / price / category */}
        <div className="mt-4 flex gap-3.5">
          <div className="relative size-[100px] shrink-0 overflow-hidden rounded-[14px] bg-sand">
            {photo ? (
              <Image src={photo} alt="" fill sizes="200px" className="object-cover" />
            ) : (
              <Utensils size={30} strokeWidth={1.75} className="absolute inset-0 m-auto text-line-strong" aria-hidden />
            )}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="absolute bottom-1.5 left-1.5 inline-flex h-6 items-center gap-1 rounded-pill bg-surface/90 px-2 text-[11px] font-semibold text-ink"
            >
              <Camera size={12} strokeWidth={2} aria-hidden />
              {t("dish.changePhoto")}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                onPickPhoto(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>
          <div className="min-w-0 flex-1 space-y-3">
            <Field label={t("dish.name")} labelTone="muted" htmlFor="dish-name">
              <Input id="dish-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} height={44} />
            </Field>
            <div className="flex gap-2.5">
              <Field label={t("dish.price")} labelTone="muted" htmlFor="dish-price" className="w-[42%]">
                <Input
                  id="dish-price"
                  inputMode="numeric"
                  height={44}
                  leading={<span className="text-[15px] font-medium text-ink">₩</span>}
                  shellClassName="gap-1.5"
                  className="tabular-nums"
                  value={price ? Number(price).toLocaleString("ko-KR") : ""}
                  onChange={(e) => setPrice(e.target.value.replace(/\D/g, "").slice(0, 8))}
                />
              </Field>
              <Field label={t("dish.category")} labelTone="muted" htmlFor="dish-category" className="min-w-0 flex-1">
                <Select id="dish-category" height={44} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          </div>
        </div>

        {/* Signature */}
        <div className="mt-4 flex items-center gap-3 rounded-[14px] border border-terracotta/30 bg-selected px-4 py-3">
          <Star size={18} strokeWidth={2} fill="currentColor" className="shrink-0 text-terracotta" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-bold text-ink">{t("dish.signature")}</p>
            <p className="text-xs font-medium text-muted">{t("dish.signatureHint")}</p>
          </div>
          <Toggle checked={isSignature} onCheckedChange={setIsSignature} label={t("dish.signature")} />
        </div>

        <Field label={t("dish.description")} labelTone="muted" htmlFor="dish-desc" className="mt-4">
          <Textarea id="dish-desc" rows={2} maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>

        <div className="mt-4">
          <p className="mb-2 text-[13px] font-medium text-muted">{t("dish.spice")}</p>
          <SegmentedControl
            label={t("dish.spice")}
            value={spice}
            onChange={setSpice}
            options={([0, 1, 2, 3] as SpiceLevel[]).map((lvl) => ({
              value: lvl,
              label: (
                <>
                  {lvl > 0 && <Flames count={lvl} />}
                  {t(`spice.${lvl}`)}
                </>
              ),
            }))}
          />
        </div>

        <div className="mt-4">
          <p className="mb-2 text-[13px] font-medium text-muted">{t("dish.diet")}</p>
          <div className="flex flex-wrap gap-1.5">
            {DIET_TAGS.map((tag) => (
              <Chip key={tag} size="sm" selectedTone="warning" selected={diet.has(tag)} onClick={() => setDiet((s) => toggleIn(s, tag))}>
                {t(`diet.${tag}`)}
              </Chip>
            ))}
          </div>
        </div>

        <div className="mt-3">
          <p className="mb-2 text-[13px] font-medium text-muted">{t("dish.allergens")}</p>
          <div className="flex flex-wrap gap-1.5">
            {ALLERGENS.map((a) => (
              <Chip
                key={a}
                size="sm"
                selectedTone="danger"
                selected={allergens.has(a)}
                onClick={() => setAllergens((s) => toggleIn(s, a))}
              >
                {t(`allergen.${a}`)}
              </Chip>
            ))}
          </div>
        </div>

        <p className="mt-4 flex gap-2 rounded-input bg-success-soft px-3.5 py-3 text-[13px] font-medium text-success">
          <Info size={16} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden />
          {t("dish.popularNote")}
        </p>
      </div>

      {error && (
        <p role="alert" className="border-t border-line bg-danger-soft px-5 py-2.5 text-[13px] font-medium text-danger">
          {error}
        </p>
      )}
      <footer className="flex items-center justify-between border-t border-line px-5 py-4">
        {dish ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="text-sm font-bold text-danger hover:underline"
          >
            {t("dish.delete")}
          </button>
        ) : (
          <span />
        )}
        <Button onClick={save} disabled={pending}>
          {t("common.save")}
        </Button>
      </footer>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={remove}
        pending={pending}
        danger
        title={t("dish.deleteTitle")}
        body={t("dish.deleteBody", { name: dish?.name ?? "" })}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
      />
    </section>
  );
}
