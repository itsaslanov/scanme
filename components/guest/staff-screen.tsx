"use client";

import Link from "next/link";
import { ChevronLeft, Hand, MessageSquare } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { resolveCart } from "@/lib/cart/cart";
import { useCart } from "@/lib/cart/use-cart";
import { track } from "@/lib/client/track";
import type { GuestDish } from "@/lib/data/guest";
import type { LanguageCode } from "@/lib/domain/types";
import { formatKoreanTime, formatWon } from "@/lib/format";
import { format, t, type Messages } from "@/lib/i18n";
import type { StaffMessages } from "@/lib/i18n/messages/staff";
import { paths } from "@/lib/paths";

/**
 * 06 · Staff view (mobile.md → 06). The card is in the restaurant's menu
 * language for the server to read; only the top line and back button are in
 * the guest's language. Nothing is sent anywhere.
 */
export function StaffScreen({
  slug,
  dishesById,
  restaurantName,
  menuLanguage,
  guestLanguageName,
  lang,
  staff: s,
  messages: m,
}: {
  slug: string;
  dishesById: Record<string, GuestDish>;
  /** In the menu language: "맥부리또 전포점". */
  restaurantName: string;
  menuLanguage: LanguageCode;
  /** "English" */
  guestLanguageName: string;
  lang: LanguageCode;
  staff: StaffMessages;
  messages: Messages;
}) {
  const { cart } = useCart(slug);
  const { lines, itemCount, total } = resolveCart(cart, dishesById);
  // Time the order was shown; fixed for the life of the screen.
  const [shownAt] = useState(() => formatKoreanTime(new Date()));
  useWakeLock();

  // Analytics: the order was shown to staff, once per visit to this screen. The cart
  // comes from storage after the first render, so wait until it has items.
  const reported = useRef(false);
  const hasItems = itemCount > 0;
  useEffect(() => {
    if (!hasItems || reported.current) return;
    reported.current = true;
    track(slug, lang, "shown");
  }, [hasItems, slug, lang]);

  return (
    <div lang={lang} className="flex min-h-dvh flex-col bg-forest px-4 pt-[calc(env(safe-area-inset-top)+20px)] pb-[calc(env(safe-area-inset-bottom)+20px)]">
      <p className="flex items-center gap-2.5 px-1 text-base font-bold text-white">
        <Hand size={22} strokeWidth={2} className="text-cream" aria-hidden />
        {t(m, "staff.showThisScreen")}
      </p>

      <article lang={menuLanguage} className="mt-5 rounded-[24px] bg-surface p-6">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-[30px] leading-tight font-bold text-ink">{s.title}</h1>
            <p className="mt-0.5 text-[13px] font-medium text-muted" suppressHydrationWarning>
              {restaurantName} · {shownAt}
            </p>
          </div>
          <span className="inline-flex h-[26px] shrink-0 items-center rounded-pill bg-sand px-2.5 text-xs font-medium text-ink">
            {format(s.guestLanguage, { language: guestLanguageName })}
          </span>
        </header>

        <hr className="my-4 border-line" />

        <ul className="space-y-3.5">
          {lines.map(({ dish, qty, lineTotal }) => (
            <li key={dish.id} className="flex items-center gap-3.5">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-input bg-forest text-xl font-bold text-white tabular-nums">
                {qty}
              </span>
              <span className="min-w-0 flex-1 text-2xl font-bold break-keep text-ink">{dish.originalName}</span>
              <span className="text-lg font-bold text-muted tabular-nums">{formatWon(lineTotal)}</span>
            </li>
          ))}
        </ul>

        {cart.note.trim() && (
          <section className="mt-4 rounded-card-sm bg-warning-soft p-4">
            <p className="flex items-center gap-1.5 text-[13px] font-bold text-warning">
              <MessageSquare size={16} strokeWidth={2} aria-hidden />
              {s.request}
            </p>
            {/* Azure translation of the note comes later; until then the original is shown once. */}
            <p className="mt-1.5 text-xl font-bold text-ink">{cart.note.trim()}</p>
          </section>
        )}

        <hr className="my-5 border-line" />

        <p className="flex items-center justify-between">
          <span className="text-base font-bold text-ink">{format(s.total, { count: itemCount })}</span>
          <span className="text-[30px] font-extrabold text-ink tabular-nums">{formatWon(total)}</span>
        </p>
        <p className="mt-4 flex h-11 items-center justify-center rounded-input bg-sand text-[13px] font-medium text-muted">
          {s.payAtCounter}
        </p>
      </article>

      <Link
        href={paths.guest.order(slug, lang)}
        className="mt-auto flex h-[54px] items-center justify-center gap-2 rounded-card-sm border border-white/15 bg-white/8 text-base font-bold text-white transition hover:bg-white/12"
      >
        <ChevronLeft size={20} strokeWidth={2.25} aria-hidden />
        {t(m, "staff.backToOrder")}
      </Link>
    </div>
  );
}

/** Keep the screen on while the server reads it (Wake Lock API, where supported). */
function useWakeLock() {
  useEffect(() => {
    if (!("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    const acquire = async () => {
      try {
        lock = await navigator.wakeLock.request("screen");
        if (cancelled) await lock.release();
      } catch {
        // Denied (battery saver, not visible): the screen just may dim.
      }
    };
    const onVisible = () => document.visibilityState === "visible" && acquire();
    acquire();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      lock?.release().catch(() => {});
    };
  }, []);
}
