"use client";

import { useState } from "react";
import { resolveCart, qtyOf } from "@/lib/cart/cart";
import { useCart } from "@/lib/cart/use-cart";
import type { GuestDish } from "@/lib/data/guest";
import { formatKoreanTime, formatWon } from "@/lib/format";
import { format, t, tCount, type Messages } from "@/lib/i18n";
import type { StaffMessages } from "@/lib/i18n/messages/staff";

/**
 * Temporary client pieces that exercise the cart on the placeholder pages.
 * Replaced by the real Dish row stepper, Order bar, Your order and Staff view.
 */

export function AddButton({ slug, dish }: { slug: string; dish: GuestDish }) {
  const { cart, setQty } = useCart(slug);
  const qty = qtyOf(cart, dish.id);
  if (!dish.isAvailable) return null;
  return (
    <span className="inline-flex items-center gap-2">
      {qty > 0 && (
        <button className="rounded border px-2" onClick={() => setQty(dish.id, qty - 1)}>
          −
        </button>
      )}
      {qty > 0 && <b>{qty}</b>}
      <button className="rounded border px-2" onClick={() => setQty(dish.id, qty + 1)}>
        +
      </button>
    </span>
  );
}

export function OrderBar({
  slug,
  dishesById,
  messages: m,
}: {
  slug: string;
  dishesById: Record<string, GuestDish>;
  messages: Messages;
}) {
  const { cart } = useCart(slug);
  const { lines, itemCount, total } = resolveCart(cart, dishesById);
  if (itemCount === 0) return null;
  return (
    <a
      href={`/${slug}/order`}
      className="fixed inset-x-4 bottom-4 mx-auto flex max-w-[398px] justify-between rounded-2xl bg-neutral-900 p-4 text-white"
    >
      <span>
        {itemCount} · {t(m, "menu.viewOrder")}
        <span className="block text-xs opacity-70">
          {lines.map((l) => l.dish.name).join(", ")}
        </span>
      </span>
      <b>{formatWon(total)} →</b>
    </a>
  );
}

export function OrderSummary({
  slug,
  dishesById,
  messages: m,
  serverLanguage,
}: {
  slug: string;
  dishesById: Record<string, GuestDish>;
  messages: Messages;
  serverLanguage: string;
}) {
  const { cart, setQty, setNote } = useCart(slug);
  const { lines, itemCount, total } = resolveCart(cart, dishesById);

  if (itemCount === 0) {
    return (
      <div>
        <h2 className="text-xl font-extrabold">{t(m, "order.empty")}</h2>
        <a href={`/${slug}/menu`} className="underline">
          {t(m, "order.backToMenu")}
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <ul className="divide-y rounded-lg border">
        {lines.map((l) => (
          <li key={l.dish.id} className="flex items-center justify-between p-2">
            <span>
              <b>{l.dish.name}</b> <span className="text-xs">{l.dish.originalName}</span>
              <span className="block">{formatWon(l.lineTotal)}</span>
            </span>
            <span className="inline-flex gap-2">
              <button className="rounded border px-2" onClick={() => setQty(l.dish.id, l.qty - 1)}>
                −
              </button>
              <b>{l.qty}</b>
              <button className="rounded border px-2" onClick={() => setQty(l.dish.id, l.qty + 1)}>
                +
              </button>
            </span>
          </li>
        ))}
      </ul>
      <input
        className="w-full rounded-lg border p-2"
        placeholder={t(m, "order.notePlaceholder")}
        value={cart.note}
        onChange={(e) => setNote(e.target.value)}
      />
      <p>
        {tCount(m, "order.itemCount", itemCount)} · {t(m, "order.total")} <b>{formatWon(total)}</b>
      </p>
      <p className="text-sm">{t(m, "order.payAtCounter")}</p>
      <a href={`/${slug}/order/staff`} className="block rounded-lg bg-neutral-900 p-3 text-center text-white">
        {t(m, "order.showToStaff")}
      </a>
      <p className="text-center text-xs">
        {t(m, "order.serverLanguage", { language: serverLanguage })}
      </p>
    </div>
  );
}

export function StaffCard({
  slug,
  dishesById,
  restaurantName,
  guestLanguageName,
  staff: s,
  messages: m,
}: {
  slug: string;
  dishesById: Record<string, GuestDish>;
  restaurantName: string;
  guestLanguageName: string;
  staff: StaffMessages;
  messages: Messages;
}) {
  const { cart } = useCart(slug);
  const { lines, itemCount, total } = resolveCart(cart, dishesById);
  // Time the order was shown; fixed for the life of the screen.
  const [shownAt] = useState(() => formatKoreanTime(new Date()));

  return (
    <div className="space-y-3">
      <p className="font-bold">{t(m, "staff.showThisScreen")}</p>
      <div className="space-y-2 rounded-2xl border p-4">
        <h2 className="text-2xl font-bold">{s.title}</h2>
        <p className="text-xs" suppressHydrationWarning>
          {restaurantName} · {shownAt}
        </p>
        <p className="text-xs">{format(s.guestLanguage, { language: guestLanguageName })}</p>
        <ul>
          {lines.map((l) => (
            <li key={l.dish.id} className="flex justify-between text-lg">
              <span>
                <b>{l.qty}</b> {l.dish.originalName}
              </span>
              <span>{formatWon(l.lineTotal)}</span>
            </li>
          ))}
        </ul>
        {cart.note && (
          <div className="rounded-lg bg-amber-50 p-2">
            <p className="text-xs font-bold">{s.request}</p>
            {/* Translated note comes from Azure later; the original is shown for now. */}
            <p className="font-bold">{cart.note}</p>
            <p className="text-xs">{format(s.original, { note: cart.note })}</p>
          </div>
        )}
        <p className="flex justify-between">
          <b>{format(s.total, { count: itemCount })}</b>
          <b className="text-xl">{formatWon(total)}</b>
        </p>
        <p className="text-center text-xs">{s.payAtCounter}</p>
      </div>
      <a href={`/${slug}/order`} className="block text-center underline">
        {t(m, "staff.backToOrder")}
      </a>
    </div>
  );
}
