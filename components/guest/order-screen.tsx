"use client";

import Link from "next/link";
import { ChevronLeft, Globe, Hand, Info, MessageSquare, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { QuantityStepper } from "@/components/ui/stepper";
import { DishPhoto } from "@/components/patterns/dish-row";
import { resolveCart } from "@/lib/cart/cart";
import { useCart } from "@/lib/cart/use-cart";
import type { GuestDish, GuestRestaurant } from "@/lib/data/guest";
import type { LanguageCode } from "@/lib/domain/types";
import { formatWon } from "@/lib/format";
import { t, tCount, type Messages } from "@/lib/i18n";
import { EmptyState } from "./empty-state";
import { paths } from "@/lib/paths";

/** 05 · Your order (mobile.md → 05). */
export function OrderScreen({
  restaurant,
  dishesById,
  lang,
  serverLanguageName,
  messages: m,
}: {
  restaurant: GuestRestaurant;
  dishesById: Record<string, GuestDish>;
  lang: LanguageCode;
  /** The menu language, named in the guest's language: "Korean". */
  serverLanguageName: string;
  messages: Messages;
}) {
  const slug = restaurant.slug;
  const { cart, setQty, setNote } = useCart(slug);
  const { lines, itemCount, total } = resolveCart(cart, dishesById);
  // "Hanok Kitchen · Seomyeon": short area (before the comma).
  const area = restaurant.areaLabel.split(",")[0];

  return (
    <div lang={lang} className="flex min-h-dvh flex-col">
      <header className="flex items-center gap-3.5 px-5 pt-[calc(env(safe-area-inset-top)+16px)]">
        <Link
          href={paths.guest.menu(slug, lang)}
          aria-label={t(m, "a11y.back")}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-pill border border-line bg-surface text-ink transition hover:bg-sand"
        >
          <ChevronLeft size={20} strokeWidth={2.25} aria-hidden />
        </Link>
        <div className="min-w-0">
          <h1 className="text-h1 text-ink">{t(m, "order.title")}</h1>
          <p className="truncate text-sm font-medium text-muted">
            {restaurant.name} · {area}
          </p>
        </div>
      </header>

      {itemCount === 0 ? (
        <EmptyState icon={ShoppingBag} title={t(m, "order.empty")} className="pt-24">
          <Button href={paths.guest.menu(slug, lang)} variant="secondary" size="lg" className="mt-7">
            {t(m, "order.backToMenu")}
          </Button>
        </EmptyState>
      ) : (
        <>
          <main className="flex-1 space-y-3 px-5 pt-5 pb-8">
            <ul className="divide-y divide-line rounded-card border border-line bg-surface">
              {lines.map(({ dish, qty, lineTotal }) => (
                <li key={dish.id} className="flex items-center gap-3 px-3.5 py-3">
                  <DishPhoto src={dish.photoUrl} alt="" size={60} radius={12} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-bold text-ink">{dish.name}</p>
                    {dish.originalName !== dish.name && (
                      <p className="truncate text-xs font-medium text-muted">{dish.originalName}</p>
                    )}
                    <p className="text-[17px] font-extrabold text-ink tabular-nums">{formatWon(lineTotal)}</p>
                  </div>
                  <QuantityStepper
                    value={qty}
                    onDecrement={() => setQty(dish.id, qty - 1)}
                    onIncrement={() => setQty(dish.id, qty + 1)}
                    decrementLabel={t(m, "a11y.removeOne")}
                    incrementLabel={t(m, "a11y.addOne")}
                  />
                </li>
              ))}
            </ul>

            <Input
              icon={MessageSquare}
              radius="card-sm"
              maxLength={200}
              placeholder={t(m, "order.notePlaceholder")}
              aria-label={t(m, "order.notePlaceholder")}
              value={cart.note}
              onChange={(e) => setNote(e.target.value)}
            />

            <section className="rounded-card-sm border border-line bg-surface p-4">
              <p className="flex justify-between text-sm">
                <span className="font-medium text-muted">{tCount(m, "order.itemCount", itemCount)}</span>
                <span className="font-semibold text-ink tabular-nums">{formatWon(total)}</span>
              </p>
              <hr className="my-3 border-line" />
              <p className="flex items-center justify-between">
                <span className="text-base font-bold text-ink">{t(m, "order.total")}</span>
                <span className="text-[26px] font-extrabold text-ink tabular-nums">{formatWon(total)}</span>
              </p>
            </section>

            <p className="flex items-center gap-2.5 rounded-[14px] bg-sand px-3.5 py-3 text-[13px] font-medium text-muted">
              <Info size={18} strokeWidth={2} className="shrink-0" aria-hidden />
              {t(m, "order.payAtCounter")}
            </p>
          </main>

          <footer className="sticky bottom-0 border-t border-line bg-surface px-5 pt-4 pb-[calc(env(safe-area-inset-bottom)+12px)]">
            <Button href={paths.guest.staff(slug, lang)} size="lg" icon={Hand} fullWidth>
              {t(m, "order.showToStaff")}
            </Button>
            <p className="mt-2.5 flex items-center justify-center gap-1.5 text-xs font-medium text-muted">
              <Globe size={14} strokeWidth={2} aria-hidden />
              {t(m, "order.serverLanguage", { language: serverLanguageName })}
            </p>
          </footer>
        </>
      )}
    </div>
  );
}
