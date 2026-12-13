"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, ExternalLink, Info, Link as LinkIcon, Mail, Pause, Play, Search, Trash2, User, X } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";
import { PageHeader } from "@/components/owner/page-header";
import type { AdminRestaurantDetail, AdminRestaurantStatus, RestaurantList } from "@/lib/data/admin";
import { deleteRestaurantAsAdmin, markRestaurantsSeen, setRestaurantStatus } from "@/lib/data/admin-actions";
import { formatDate, formatNumber, initials } from "@/lib/format";
import { cx } from "@/lib/cx";
import { RestaurantAvatar, RestaurantStatusBadge } from "../status";

/** D · Restaurants (super-admin.md → D). All state lives in the URL: ?status, ?q, ?page, ?id. */

export interface RestaurantsQuery {
  status?: AdminRestaurantStatus;
  q?: string;
  page?: number;
  id?: string;
}

function href(q: RestaurantsQuery): string {
  const p = new URLSearchParams();
  if (q.status) p.set("status", q.status);
  if (q.q) p.set("q", q.q);
  if (q.page && q.page > 1) p.set("page", String(q.page));
  if (q.id) p.set("id", q.id);
  const s = p.toString();
  return s ? `/restaurants?${s}` : "/restaurants";
}

const CHIPS: { status?: AdminRestaurantStatus; label: string; key: "all" | AdminRestaurantStatus }[] = [
  { label: "All", key: "all" },
  { status: "active", label: "Active", key: "active" },
  { status: "no-menu", label: "No menu yet", key: "no-menu" },
  { status: "suspended", label: "Suspended", key: "suspended" },
];

export function RestaurantsScreen({
  list,
  query,
  detail,
  guestMenuBase,
  displayMenuBase,
}: {
  list: RestaurantList;
  query: RestaurantsQuery;
  detail: AdminRestaurantDetail | null;
  /** "http://menu.localhost:3000" — for "Open guest menu". */
  guestMenuBase: string;
  /** "menu.localhost:3000" — shown in the panel. */
  displayMenuBase: string;
}) {
  const router = useRouter();
  const [search, setSearch] = useState(query.q ?? "");
  const [, startTransition] = useTransition();

  // Opening this page clears the sidebar "N new" badge.
  const marked = useRef(false);
  useEffect(() => {
    if (marked.current) return;
    marked.current = true;
    markRestaurantsSeen();
  }, []);

  // Debounced search → URL (client-side, replaces history).
  useEffect(() => {
    if (search === (query.q ?? "")) return;
    const t = setTimeout(
      () => startTransition(() => router.replace(href({ status: query.status, q: search.trim() || undefined }), { scroll: false })),
      250,
    );
    return () => clearTimeout(t);
  }, [search, query.q, query.status, router]);

  const total = list.counts.all;

  return (
    <>
      <PageHeader
        variant="admin"
        title="Restaurants"
        subtitle={`${formatNumber(total)} restaurants · everything is free during launch`}
        actions={
          <Input
            type="search"
            icon={Search}
            height={44}
            shellClassName="w-[294px]"
            className="text-sm"
            placeholder="Search name, owner email, area..."
            aria-label="Search restaurants"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        }
      />

      <nav aria-label="Filter by status" className="-mt-2 mb-5 flex gap-2">
        {CHIPS.map((c) => {
          const selected = (query.status ?? undefined) === c.status;
          return (
            <Link
              key={c.key}
              href={href({ status: c.status, q: query.q })}
              scroll={false}
              aria-current={selected || undefined}
              className={cx(
                "inline-flex h-[34px] items-center gap-2 rounded-pill border pr-1.5 pl-3.5 text-sm font-semibold transition",
                selected ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink hover:bg-sand",
              )}
            >
              {c.label}
              <span
                className={cx(
                  "inline-flex h-5 min-w-5 items-center justify-center rounded-pill px-[7px] text-[11px] font-bold",
                  selected ? "bg-white/15 text-white" : "bg-sand text-muted",
                )}
              >
                {list.counts[c.key]}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="flex items-start gap-4">
        <section className="min-w-0 flex-1 overflow-hidden rounded-card border border-line bg-surface">
          <table className="w-full table-fixed text-left">
            <thead className="bg-sand-light">
              <tr className="h-10 text-label text-muted">
                <th className="px-5 font-bold">RESTAURANT</th>
                <th className="w-[190px] font-bold">OWNER</th>
                <th className="w-[70px] font-bold">DISHES</th>
                <th className="w-[90px] font-bold">SCANS 30D</th>
                <th className="w-[120px] font-bold">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-sm font-medium text-muted">
                    No restaurants match{query.q ? ` “${query.q}”` : ""}.
                  </td>
                </tr>
              )}
              {list.rows.map((r) => {
                const selected = r.id === detail?.id;
                const rowHref = href({ ...query, id: selected ? undefined : r.id });
                return (
                  <tr
                    key={r.id}
                    onClick={() => router.push(rowHref, { scroll: false })}
                    className={cx("h-[58px] cursor-pointer transition", selected ? "bg-selected" : "hover:bg-background")}
                  >
                    <td className="px-5">
                      <Link href={rowHref} scroll={false} className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
                        <RestaurantAvatar initials={initials(r.name)} suspended={r.status === "suspended"} />
                        <span className="min-w-0">
                          <span className={cx("block truncate text-[15px] font-bold", selected ? "text-terracotta" : "text-ink")}>
                            {r.name}
                          </span>
                          <span className="block truncate text-xs font-medium text-muted">
                            {r.originalName} · {r.areaLabel}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="truncate pr-3 text-sm font-medium text-muted">{r.ownerEmail}</td>
                    <td className="text-[15px] font-bold text-ink tabular-nums">{r.dishCount}</td>
                    <td className="text-[15px] font-bold text-ink tabular-nums">{formatNumber(r.scans30d)}</td>
                    <td>
                      <RestaurantStatusBadge status={r.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <footer className="flex h-[52px] items-center justify-between border-t border-line px-5">
            <span className="text-[13px] font-medium text-muted">
              {list.total === 0
                ? "No results"
                : `Showing ${(list.page - 1) * 8 + 1}–${(list.page - 1) * 8 + list.rows.length} of ${formatNumber(list.total)}`}
            </span>
            <Pagination page={list.page} pageCount={list.pageCount} hrefFor={(p) => href({ ...query, page: p, id: undefined })} />
          </footer>
        </section>

        {detail && (
          <DetailPanel
            key={detail.id}
            detail={detail}
            closeHref={href({ ...query, id: undefined })}
            guestUrl={`${guestMenuBase}/${detail.slug}`}
            displayLink={`${displayMenuBase}/${detail.slug}`}
          />
        )}
      </div>
    </>
  );
}

/** 1 2 3 … 16 */
function Pagination({ page, pageCount, hrefFor }: { page: number; pageCount: number; hrefFor: (p: number) => string }) {
  const pages: (number | "…")[] = [];
  for (let p = 1; p <= pageCount; p++) {
    if (p === 1 || p === pageCount || Math.abs(p - page) <= 1 || (page <= 2 && p <= 3)) pages.push(p);
    else if (pages[pages.length - 1] !== "…") pages.push("…");
  }
  return (
    <nav aria-label="Pages" className="flex gap-1.5">
      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className="inline-flex size-[30px] items-center justify-center rounded-small border border-line text-[13px] font-semibold text-muted">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={hrefFor(p)}
            scroll={false}
            aria-current={p === page ? "page" : undefined}
            className={cx(
              "inline-flex size-[30px] items-center justify-center rounded-small border text-[13px] font-semibold tabular-nums transition",
              p === page ? "border-ink bg-ink text-white" : "border-line text-ink hover:bg-sand",
            )}
          >
            {p}
          </Link>
        ),
      )}
    </nav>
  );
}

function DetailPanel({
  detail: d,
  closeHref,
  guestUrl,
  displayLink,
}: {
  detail: AdminRestaurantDetail;
  closeHref: string;
  guestUrl: string;
  displayLink: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirm, setConfirm] = useState<"suspend" | "delete" | null>(null);
  const suspended = d.status === "suspended";

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, success: string, after?: () => void) =>
    startTransition(async () => {
      const r = await fn();
      setConfirm(null);
      if (!r.ok) return toast(r.error ?? "Something went wrong", "error");
      toast(success);
      after?.();
    });

  return (
    <aside aria-label={`${d.name} details`} className="w-[318px] shrink-0 rounded-card border border-line bg-surface p-5">
      <div className="flex items-start gap-3">
        <RestaurantAvatar initials={initials(d.name)} suspended={suspended} size={48} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xl font-bold text-ink">{d.name}</h2>
          <div className="mt-1">
            <RestaurantStatusBadge status={d.status} />
          </div>
        </div>
        <Link
          href={closeHref}
          scroll={false}
          aria-label="Close"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-pill bg-sand text-ink transition hover:brightness-95"
        >
          <X size={16} strokeWidth={2.25} aria-hidden />
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <Tile value={String(d.dishCount)} label="Dishes" />
        <Tile value={formatNumber(d.scans30d)} label="Scans 30d" />
        <Tile value={d.topLanguage ? d.topLanguage.toUpperCase() : "—"} label="Top language" />
      </div>

      <dl className="mt-4 space-y-3 text-sm">
        <InfoRow icon={User} label="Owner" value={d.ownerName} />
        <InfoRow icon={Mail} label="Email" value={d.ownerEmail} />
        <InfoRow icon={Calendar} label="Joined" value={formatDate(d.createdAt)} />
        <InfoRow icon={LinkIcon} label="Menu link" value={displayLink} wrap />
      </dl>

      <hr className="my-4 border-line" />

      <Button href={guestUrl} external variant="secondary" icon={ExternalLink} fullWidth className="h-11">
        Open guest menu
      </Button>
      {suspended ? (
        <Button
          variant="secondary"
          icon={Play}
          fullWidth
          className="mt-2.5 h-11"
          disabled={pending}
          onClick={() => run(() => setRestaurantStatus(d.id, "active"), "Restaurant is live again")}
        >
          Unsuspend restaurant
        </Button>
      ) : (
        <Button variant="danger" icon={Pause} fullWidth className="mt-2.5 h-11" disabled={pending} onClick={() => setConfirm("suspend")}>
          Suspend restaurant
        </Button>
      )}
      <p className="mt-3 flex gap-1.5 text-xs font-medium text-muted">
        <Info size={14} strokeWidth={2} className="mt-px shrink-0" aria-hidden />
        Suspended menus show “Menu unavailable” when scanned. You can turn it back on anytime.
      </p>
      <button
        type="button"
        onClick={() => setConfirm("delete")}
        className="mx-auto mt-3 flex items-center gap-1.5 text-sm font-bold text-danger hover:underline"
      >
        <Trash2 size={14} strokeWidth={2} aria-hidden />
        Delete restaurant
      </button>

      <ConfirmDialog
        open={confirm === "suspend"}
        onClose={() => setConfirm(null)}
        danger
        pending={pending}
        cancelLabel="Cancel"
        title={`Suspend ${d.name}?`}
        body="Guests who scan its QR code will see “Menu not available” until you turn it back on."
        confirmLabel="Suspend"
        onConfirm={() => run(() => setRestaurantStatus(d.id, "suspended"), "Restaurant suspended")}
      />
      <ConfirmDialog
        open={confirm === "delete"}
        onClose={() => setConfirm(null)}
        danger
        pending={pending}
        cancelLabel="Cancel"
        title={`Delete ${d.name}?`}
        body="The menu, photos and owner account are removed and the QR code stops working. This can’t be undone."
        confirmLabel="Delete restaurant"
        onConfirm={() =>
          run(() => deleteRestaurantAsAdmin(d.id), "Restaurant deleted", () => router.replace(closeHref, { scroll: false }))
        }
      />
    </aside>
  );
}

function Tile({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-input bg-sand px-2.5 py-2.5">
      <p className="text-xl font-extrabold text-ink tabular-nums">{value}</p>
      <p className="text-xs font-medium whitespace-nowrap text-muted">{label}</p>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
  wrap = false,
}: {
  icon: typeof User;
  label: string;
  value: string;
  wrap?: boolean;
}) {
  return (
    <div className="flex items-start gap-2">
      <Icon size={16} strokeWidth={2} className="mt-0.5 shrink-0 text-muted" aria-hidden />
      <dt className="w-[74px] shrink-0 text-[13px] font-medium text-muted">{label}</dt>
      <dd className={cx("min-w-0 flex-1 font-semibold text-ink", wrap ? "break-all" : "truncate")}>{value}</dd>
    </div>
  );
}
