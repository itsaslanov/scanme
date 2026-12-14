"use client";

import Image from "next/image";
import { Info, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ChefsPickBadge, DietTag, PopularBadge, TAG_TONE } from "@/components/ui/badge";
import { IconButton } from "@/components/ui/icon-button";
import { IngredientChip } from "@/components/ui/chip";
import { QuantityStepper } from "@/components/ui/stepper";
import { SpiceMeter } from "@/components/ui/segmented";
import type { GuestDish } from "@/lib/data/guest";
import { formatWon } from "@/lib/format";
import { t, type Messages } from "@/lib/i18n";

/**
 * 04 · Dish detail (mobile.md → 04): bottom sheet over the menu.
 * Close: overlay tap, ✕, Escape, or drag the photo/handle down.
 */
export function DishSheet({
  dish,
  messages: m,
  onAdd,
  onClose,
}: {
  dish: GuestDish;
  messages: Messages;
  onAdd: (qty: number) => void;
  onClose: () => void;
}) {
  const [qty, setQty] = useState(1);
  const [dragY, setDragY] = useState(0);
  const dragStart = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Escape closes; the page behind doesn't scroll; focus starts on ✕.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  const onPointerDown = (e: React.PointerEvent) => {
    // Pointer capture would steal the click from the ✕ button inside the drag area.
    if ((e.target as HTMLElement).closest("button")) return;
    dragStart.current = e.clientY;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (dragStart.current !== null) setDragY(Math.max(0, e.clientY - dragStart.current));
  };
  const onPointerUp = () => {
    if (dragY > 100) onClose();
    dragStart.current = null;
    setDragY(0);
  };

  const allergenText = dish.allergens.length
    ? t(m, "dish.allergens", {
        allergens: joinList(dish.allergens.map((a) => t(m, `allergen.${a}`)), t(m, "list.and")),
      })
    : null;

  return (
    <div className="fixed inset-0 z-50 mx-auto max-w-[430px]" role="dialog" aria-modal="true" aria-labelledby="dish-title">
      <button
        type="button"
        aria-label={t(m, "a11y.close")}
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 animate-[fade-in_160ms_ease-out] bg-ink/45"
      />
      <div
        className="absolute inset-x-0 top-[72px] bottom-0 flex animate-[sheet-up_220ms_cubic-bezier(0.2,0.8,0.2,1)] flex-col overflow-hidden rounded-t-sheet bg-background shadow-floating"
        style={{ transform: dragY ? `translateY(${dragY}px)` : undefined }}
      >
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {/* Hero photo, also the drag area */}
          <div
            className="relative h-[232px] shrink-0 touch-none bg-sand"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            {dish.photoUrl && (
              <Image src={dish.photoUrl} alt="" fill sizes="430px" priority className="object-cover" />
            )}
            <span aria-hidden className="absolute top-2.5 left-1/2 h-1 w-9 -translate-x-1/2 rounded-pill bg-white/80" />
            <IconButton
              ref={closeRef}
              icon={X}
              label={t(m, "a11y.close")}
              size={40}
              tone="surface"
              onClick={onClose}
              className="absolute top-3.5 right-3.5"
            />
          </div>

          <div className="px-6 pt-5 pb-6">
            <div className="flex min-h-[22px] items-center justify-between gap-3">
              <span className="flex flex-wrap gap-1.5">
                {dish.isSignature && <ChefsPickBadge>{t(m, "menu.chefsPick")}</ChefsPickBadge>}
                {dish.isPopular && <PopularBadge size="md">{t(m, "menu.popular")}</PopularBadge>}
              </span>
              <span className="text-2xl font-extrabold text-ink tabular-nums">{formatWon(dish.price)}</span>
            </div>
            <h2 id="dish-title" className="mt-2.5 text-[30px] leading-tight font-extrabold tracking-[-0.025em] text-ink">
              {dish.name}
            </h2>
            {dish.originalName !== dish.name && (
              <p className="mt-1 text-[15px] font-medium text-muted">{dish.originalName}</p>
            )}
            {!dish.isAvailable && (
              <div className="mt-3">
                <DietTag kind="sold-out">{t(m, "menu.soldOut")}</DietTag>
              </div>
            )}
            {dish.description && (
              <p className="mt-4 text-base leading-normal font-medium text-muted">{dish.description}</p>
            )}

            {(dish.dietTags.length > 0 || dish.ingredients.length > 0) && (
              <>
                <h3 className="mt-5 text-h3 text-ink">{t(m, "dish.whatsInside")}</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {dish.dietTags.map((tag) => {
                    const tone = TAG_TONE[tag];
                    return (
                      <IngredientChip key={tag} tone={tone === "ink" || tone === "cream" ? "neutral" : tone}>
                        {t(m, `tag.${tag}`)}
                      </IngredientChip>
                    );
                  })}
                  {dish.ingredients.map((i) => (
                    <IngredientChip key={i}>{i}</IngredientChip>
                  ))}
                </div>
              </>
            )}

            {!!dish.spiceLevel && (
              <div className="mt-4 flex items-center justify-between rounded-card-sm border border-line bg-surface p-4">
                <div>
                  <p className="text-[15px] font-bold text-ink">{t(m, "dish.spiceLevel")}</p>
                  <p className="text-xs font-medium text-muted">{t(m, `dish.spice.${dish.spiceLevel}`)}</p>
                </div>
                <SpiceMeter level={dish.spiceLevel} />
              </div>
            )}

            {allergenText && (
              <div className="mt-3 flex gap-2.5 rounded-[14px] bg-warning-soft px-4 py-3.5 text-sm font-medium text-warning">
                <Info size={18} strokeWidth={2} className="mt-px shrink-0" aria-hidden />
                <p>{allergenText}</p>
              </div>
            )}
          </div>
        </div>

        {dish.isAvailable && (
          <div className="flex shrink-0 items-center gap-3 border-t border-line bg-surface px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+12px)]">
            <QuantityStepper
              size="lg"
              value={qty}
              min={1}
              onDecrement={() => setQty((q) => Math.max(1, q - 1))}
              onIncrement={() => setQty((q) => q + 1)}
              decrementLabel={t(m, "a11y.removeOne")}
              incrementLabel={t(m, "a11y.addOne")}
            />
            <Button
              size="lg"
              fullWidth
              // `!`: cx doesn't resolve conflicts with the lg size's height and padding.
              className="h-14! min-w-0 flex-1 px-4!"
              onClick={() => onAdd(qty)}
            >
              <span className="flex w-full min-w-0 items-center justify-between gap-3">
                <span className="min-w-0 truncate">{t(m, "dish.addToOrder")}</span>
                <span className="shrink-0 tabular-nums">{formatWon(dish.price * qty)}</span>
              </span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

/** "soy, sesame and fish sauce" */
function joinList(items: string[], and: string): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")}${and}${items[items.length - 1]}`;
}
