"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CookingPot, Globe, House, ScanLine, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import { useTransition } from "react";
import { SegmentedControl } from "@/components/ui/segmented";
import { StatusBadge } from "@/components/ui/badge";
import { PageHeader } from "@/components/owner/page-header";
import type { AdminOverview, OverviewRange } from "@/lib/data/admin";
import { useNow } from "@/lib/client/use-now";
import { formatNumber, greetingEn, initials, relativeTimeEn } from "@/lib/format";
import { getLanguage } from "@/lib/i18n/languages";
import { cx } from "@/lib/cx";
import { RestaurantAvatar, RestaurantStatusBadge } from "../status";
import { paths } from "@/lib/paths";

/** C · Overview (super-admin.md → C). */
export function OverviewScreen({ data, adminName }: { data: AdminOverview; adminName: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const now = useNow();
  const firstName = adminName.split(" ")[0];

  const setRange = (range: OverviewRange) =>
    startTransition(() => router.replace(range === "30d" ? paths.admin.home : `${paths.admin.home}?range=${range}`, { scroll: false }));

  return (
    <>
      <PageHeader
        variant="admin"
        title={now ? `${greetingEn(now)}, ${firstName}` : `Hello, ${firstName}`}
        subtitle="Here’s how Oaziz Menu is doing across all restaurants."
        actions={
          <SegmentedControl
            label="Range"
            tone="ink"
            value={data.range}
            onChange={setRange}
            className="w-[230px]"
            options={[
              { value: "7d", label: "7 days" },
              { value: "30d", label: "30 days" },
              { value: "all", label: "All time" },
            ]}
          />
        }
      />

      <div className={cx("transition-opacity", pending && "opacity-60")}>
        <div className="grid grid-cols-4 gap-4">
          <StatCard highlight icon={House} label="Restaurants" value={formatNumber(data.restaurantCount)} trend={data.restaurantsTrend} />
          <StatCard icon={CookingPot} label="Dishes on menus" value={formatNumber(data.dishCount)} trend={data.dishesTrend} />
          <StatCard icon={ScanLine} label="Menu scans" value={formatNumber(data.menuScans)} trend={data.menuScansTrend} />
          <StatCard icon={Globe} label="Translations made" value={formatNumber(data.translationsMade)} trend="Into the guest’s language" />
        </div>

        <div className="mt-4 flex gap-4">
          <section className="min-w-0 flex-[1.8] rounded-card border border-line bg-surface px-6 py-5">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-[17px] font-bold text-ink">New restaurants</h2>
                <p className="mt-0.5 text-[13px] font-medium text-muted">Signups per week · last 12 weeks</p>
              </div>
              <StatusBadge tone="success">Free for everyone</StatusBadge>
            </div>
            <BarChart values={data.weeklySignups} />
          </section>

          <section className="min-w-0 flex-1 rounded-card border border-line bg-surface px-6 py-5">
            <h2 className="text-[17px] font-bold text-ink">Guest languages</h2>
            <p className="mt-0.5 text-[13px] font-medium text-muted">Which language guests read the menu in</p>
            {data.guestLanguages.length === 0 && (
              <p className="mt-4 text-sm font-medium text-muted">No menu scans in this period yet.</p>
            )}
            <ul className="mt-4 space-y-3.5">
              {data.guestLanguages.map((l, i) => (
                <li key={l.language}>
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold text-ink">{getLanguage(l.language)?.nativeName ?? l.language}</span>
                    <span className="font-extrabold text-ink tabular-nums">{l.percent}%</span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-pill bg-sand" role="presentation">
                    <div
                      className={cx("h-full rounded-pill", i === 0 ? "bg-terracotta" : "bg-forest-soft")}
                      // Scaled to the most-read language, so the top bar is full.
                      style={{ width: `${(l.percent / Math.max(1, data.guestLanguages[0].percent)) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="mt-4 overflow-hidden rounded-card border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-6 py-5">
            <h2 className="text-[17px] font-bold text-ink">Recent signups</h2>
            <Link href={paths.admin.restaurants} className="inline-flex items-center gap-1 text-sm font-bold text-terracotta hover:underline">
              View all restaurants
              <ArrowRight size={14} strokeWidth={2.5} aria-hidden />
            </Link>
          </div>
          <ul className="divide-y divide-line">
            {data.recentSignups.map((r) => (
              <li key={r.id}>
                <Link
                  href={`${paths.admin.restaurants}?id=${r.id}`}
                  className="flex h-14 items-center gap-3 px-6 transition hover:bg-background"
                >
                  <RestaurantAvatar initials={initials(r.name)} suspended={r.status === "suspended"} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-bold text-ink">{r.name}</span>
                    <span className="block truncate text-xs font-medium text-muted">
                      {r.originalName} · {r.areaLabel}
                    </span>
                  </span>
                  <span className="w-[120px] text-sm font-medium text-muted">{r.dishCount} dishes</span>
                  <span className="w-[130px] text-sm font-medium text-muted">{now ? relativeTimeEn(r.createdAt, now) : ""}</span>
                  <span className="w-[100px]">
                    <RestaurantStatusBadge status={r.status} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  trend,
  highlight = false,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  trend: string;
  highlight?: boolean;
}) {
  // "−8% vs last week" (analytics.ts writes a real minus sign).
  const falling = trend.startsWith("−");
  return (
    <section
      className={cx(
        "flex flex-col gap-2.5 rounded-card p-5",
        highlight ? "bg-forest text-white" : "border border-line bg-surface",
      )}
    >
      <p className="flex items-center gap-2.5">
        <span
          className={cx(
            "inline-flex size-8 items-center justify-center rounded-[10px]",
            highlight ? "bg-white/10 text-white" : "bg-sand text-ink",
          )}
        >
          <Icon size={16} strokeWidth={2} aria-hidden />
        </span>
        <span className={cx("text-sm font-medium", highlight ? "text-white/75" : "text-muted")}>{label}</span>
      </p>
      <p className={cx("text-[30px] leading-none font-extrabold tabular-nums", highlight ? "text-white" : "text-ink")}>
        {value}
      </p>
      <p
        className={cx(
          "flex items-center gap-1 text-[13px] font-bold",
          highlight ? "text-white" : falling ? "text-muted" : "text-success",
        )}
      >
        {falling ? (
          <TrendingDown size={14} strokeWidth={2.25} aria-hidden />
        ) : (
          <TrendingUp size={14} strokeWidth={2.25} aria-hidden />
        )}
        {trend}
      </p>
    </section>
  );
}

/** 12 weekly bars, current week terracotta. No axis, no grid (spec). */
/** Sign-ups per week, oldest first; the last bar (this week) is highlighted. */
function BarChart({ values }: { values: number[] }) {
  const max = Math.max(...values, 1);
  return (
    <figure className="mt-4" aria-label={`Restaurant signups per week, last ${values.length} weeks: ${values.join(", ")}`}>
      <div className="flex h-[180px] items-end gap-3">
        {values.map((v, i) => (
          <div
            key={i}
            title={`W${i + 1}: ${v} ${v === 1 ? "signup" : "signups"}`}
            className={cx("flex-1 rounded-t-[6px]", i === values.length - 1 ? "bg-terracotta" : "bg-forest-soft")}
            // A thin stub for empty weeks, so the axis still reads as 12 weeks.
            style={{ height: v ? `${(v / max) * 100}%` : "3px" }}
          />
        ))}
      </div>
      <div className="mt-2 flex gap-3">
        {values.map((_, i) => (
          <span key={i} className="flex-1 text-center text-[11px] font-medium text-muted">
            W{i + 1}
          </span>
        ))}
      </div>
    </figure>
  );
}
