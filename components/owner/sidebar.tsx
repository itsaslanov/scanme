"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { House, List, LogOut, QrCode, SlidersHorizontal, type LucideIcon } from "lucide-react";
import { CountBadge } from "@/components/ui/badge";
import { Logo } from "@/components/ui/logo";
import { cx } from "@/lib/cx";
import { paths } from "@/lib/paths";
import { signOutOwner } from "@/lib/data/auth-actions";
import type { OwnerKey } from "@/lib/i18n/owner";
import { OwnerLanguageSwitch, useOwnerI18n } from "./i18n";

/** Owner sidebar (owner-panel.md → Sidebar). 248 wide, forest. */

const NAV: { href: string; label: OwnerKey; icon: LucideIcon; badge?: "dishes" }[] = [
  { href: paths.owner.menu, label: "nav.menu", icon: List, badge: "dishes" },
  { href: paths.owner.qr, label: "nav.qr", icon: QrCode },
  { href: paths.owner.restaurant, label: "nav.restaurant", icon: House },
  { href: paths.owner.settings, label: "nav.settings", icon: SlidersHorizontal },
];

export function OwnerSidebar({
  restaurantName,
  areaLabel,
  initials,
  dishCount,
  userName,
}: {
  restaurantName: string;
  areaLabel: string;
  /** From the latin name: "HK". */
  initials: string;
  dishCount: number;
  userName: string;
}) {
  const { t } = useOwnerI18n();
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, startSignOut] = useTransition();

  return (
    <aside className="sticky top-0 flex h-dvh w-[248px] shrink-0 flex-col bg-forest p-4 text-white">
      <div className="px-1 py-2">
        <Logo size={34} />
      </div>

      <div className="mt-4 flex items-center gap-2.5 rounded-input bg-white/7 p-3">
        <span className="inline-flex size-[34px] shrink-0 items-center justify-center rounded-small bg-cream text-[13px] font-extrabold text-ink">
          {initials}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-bold">{restaurantName}</span>
          <span className="block truncate text-xs font-medium text-white/60">{areaLabel}</span>
        </span>
      </div>

      <p className="mt-6 px-2 text-[11px] font-semibold text-white/50">{t("nav.section")}</p>
      <nav className="mt-2 flex flex-col gap-1">
        {NAV.map(({ href, label, icon: Icon, badge }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cx(
                "flex h-10 items-center gap-3 rounded-[10px] px-3 text-[15px] transition",
                active ? "bg-white/10 font-bold text-white" : "font-medium text-white/85 hover:bg-white/5",
              )}
            >
              <Icon size={18} strokeWidth={2} aria-hidden />
              <span className="flex-1">{t(label)}</span>
              {badge === "dishes" && dishCount > 0 && <CountBadge>{dishCount}</CountBadge>}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex items-center gap-2.5 p-2">
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-pill bg-white/10 text-[13px] font-bold">
          {userName.slice(0, 1)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold">{userName}</span>
          <span className="block text-xs font-medium text-white/55">{t("common.owner")}</span>
        </span>
        <OwnerLanguageSwitch tone="dark" />
        <button
          type="button"
          aria-label={t("nav.logout")}
          title={t("nav.logout")}
          disabled={signingOut}
          onClick={() =>
            startSignOut(async () => {
              await signOutOwner();
              router.push(paths.owner.login);
              router.refresh();
            })
          }
          className="rounded-small p-1 text-white/70 transition hover:text-white disabled:opacity-50"
        >
          <LogOut size={18} strokeWidth={2} aria-hidden />
        </button>
      </div>
    </aside>
  );
}
