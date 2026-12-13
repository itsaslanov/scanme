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
import { ALLERGEN_LABEL_KO, DIET_LABEL_KO, SPICE_LABEL_KO } from "@/lib/i18n/owner-labels";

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
          toast(r.ok ? "사진을 바꿨어요" : r.error, r.ok ? "success" : "error");
        });
      }
    } catch {
      toast("사진을 읽을 수 없어요. 다른 파일을 선택해 주세요.", "error");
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
      toast("저장했어요");
      onSaved(r.data.id);
    });

  const remove = () =>
    startTransition(async () => {
      if (!dish) return;
      const r = await deleteDish(dish.id);
      setConfirmDelete(false);
      if (!r.ok) return toast(r.error, "error");
      toast("메뉴를 삭제했어요");
      onDeleted();
    });

  return (
    <section
      aria-label="메뉴 수정"
      className="sticky top-7 flex max-h-[calc(100dvh-148px)] w-[400px] shrink-0 flex-col overflow-hidden rounded-card border border-line bg-surface"
    >
      <div className="flex-1 overflow-y-auto p-5">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold text-ink">{dish ? "메뉴 수정" : "메뉴 추가"}</h2>
          <span className="inline-flex h-[22px] items-center gap-1 rounded-pill bg-sand px-2 text-[11px] font-semibold text-muted">
            <Globe size={12} strokeWidth={2} aria-hidden />
            {menuLanguageName}
          </span>
          <IconButton icon={X} label="닫기" size={32} tone="sand" onClick={onClose} className="ml-auto" />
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
              사진 변경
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
            <Field label="메뉴 이름" labelTone="muted" htmlFor="dish-name">
              <Input id="dish-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} height={44} />
            </Field>
            <div className="flex gap-2.5">
              <Field label="가격" labelTone="muted" htmlFor="dish-price" className="w-[42%]">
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
              <Field label="카테고리" labelTone="muted" htmlFor="dish-category" className="min-w-0 flex-1">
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
            <p className="text-[15px] font-bold text-ink">대표 메뉴로 표시</p>
            <p className="text-xs font-medium text-muted">손님 메뉴 맨 위에 ‘Chef&apos;s pick’으로 보여요</p>
          </div>
          <Toggle checked={isSignature} onCheckedChange={setIsSignature} label="대표 메뉴로 표시" />
        </div>

        <Field label="설명" labelTone="muted" htmlFor="dish-desc" className="mt-4">
          <Textarea id="dish-desc" rows={2} maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>

        <div className="mt-4">
          <p className="mb-2 text-[13px] font-medium text-muted">맵기</p>
          <SegmentedControl
            label="맵기"
            value={spice}
            onChange={setSpice}
            options={([0, 1, 2, 3] as SpiceLevel[]).map((lvl) => ({
              value: lvl,
              label: (
                <>
                  {lvl > 0 && <Flames count={lvl} />}
                  {SPICE_LABEL_KO[lvl]}
                </>
              ),
            }))}
          />
        </div>

        <div className="mt-4">
          <p className="mb-2 text-[13px] font-medium text-muted">재료 · 식단</p>
          <div className="flex flex-wrap gap-1.5">
            {DIET_TAGS.map((t) => (
              <Chip key={t} size="sm" selectedTone="warning" selected={diet.has(t)} onClick={() => setDiet((s) => toggleIn(s, t))}>
                {DIET_LABEL_KO[t]}
              </Chip>
            ))}
          </div>
        </div>

        <div className="mt-3">
          <p className="mb-2 text-[13px] font-medium text-muted">알레르기 유발 성분</p>
          <div className="flex flex-wrap gap-1.5">
            {ALLERGENS.map((a) => (
              <Chip
                key={a}
                size="sm"
                selectedTone="danger"
                selected={allergens.has(a)}
                onClick={() => setAllergens((s) => toggleIn(s, a))}
              >
                {ALLERGEN_LABEL_KO[a]}
              </Chip>
            ))}
          </div>
        </div>

        <p className="mt-4 flex gap-2 rounded-input bg-success-soft px-3.5 py-3 text-[13px] font-medium text-success">
          <Info size={16} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden />
          손님 데이터가 쌓이면 ‘인기’ 배지가 자동으로 추가돼요.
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
            메뉴 삭제
          </button>
        ) : (
          <span />
        )}
        <Button onClick={save} disabled={pending}>
          저장하기
        </Button>
      </footer>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={remove}
        pending={pending}
        danger
        title="메뉴를 삭제할까요?"
        body={`‘${dish?.name ?? ""}’이(가) 손님 메뉴에서도 사라져요. 되돌릴 수 없어요.`}
        confirmLabel="삭제"
      />
    </section>
  );
}
