"use client";

import { Check, CircleAlert, Info } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cx } from "@/lib/cx";

/**
 * Minimal toasts ("복사했어요", "저장했어요"). Call `toast()` from any client
 * code; render one <Toaster /> per app root. "notice" is for longer news
 * that isn't an error (saved, but translation waits), so it stays up longer.
 */

interface Toast {
  id: number;
  message: string;
  tone: "success" | "error" | "notice";
}

let toasts: Toast[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function toast(message: string, tone: Toast["tone"] = "success") {
  const id = nextId++;
  toasts = [...toasts, { id, message, tone }];
  emit();
  window.setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    emit();
  }, tone === "notice" ? 7000 : tone === "error" ? 4000 : 2200);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const EMPTY: Toast[] = [];

export function Toaster() {
  const list = useSyncExternalStore(subscribe, () => toasts, () => EMPTY);
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex flex-col items-center gap-2 px-4"
    >
      {list.map((t) => (
        <div
          key={t.id}
          role={t.tone === "error" ? "alert" : "status"}
          className={cx(
            "pointer-events-auto flex animate-[toast-in_180ms_ease-out] items-center gap-2 rounded-pill px-4 py-2.5 text-sm font-semibold shadow-floating",
            t.tone === "error" ? "bg-danger text-white" : "bg-ink text-white",
            t.tone === "notice" && "max-w-md rounded-[14px]",
          )}
        >
          {t.tone === "success" ? (
            <Check size={16} strokeWidth={2.5} aria-hidden />
          ) : t.tone === "notice" ? (
            <Info size={16} strokeWidth={2.25} aria-hidden className="shrink-0" />
          ) : (
            <CircleAlert size={16} strokeWidth={2.25} aria-hidden />
          )}
          {t.message}
        </div>
      ))}
    </div>
  );
}
