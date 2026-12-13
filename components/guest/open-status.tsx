"use client";

import type { DayHours } from "@/lib/domain/types";
import { getOpenStatus } from "@/lib/format";
import { t, type Messages } from "@/lib/i18n";
import { cx } from "@/lib/cx";
import { useNow } from "@/lib/client/use-now";

/** "● Open until 22:00" / "● Closed · Opens 11:00" under the restaurant name (03). */
export function OpenStatus({
  hours,
  breakTime = null,
  messages: m,
}: {
  hours: DayHours[];
  breakTime?: { start: string; end: string } | null;
  messages: Messages;
}) {
  const now = useNow();
  if (!now) return <p className="h-5" aria-hidden />;

  const status = getOpenStatus(hours, now, breakTime);
  const text = status.open
    ? t(m, "menu.openUntil", { time: status.closesAt })
    : status.opensAt
      ? t(m, "menu.closedOpensAt", { time: status.opensAt })
      : t(m, "menu.closed");

  return (
    <p className="flex h-5 items-center gap-1.5 text-[13px] font-medium text-muted">
      <span
        aria-hidden
        className={cx("size-1.5 rounded-pill", status.open ? "bg-success" : "bg-muted")}
      />
      {text}
    </p>
  );
}
