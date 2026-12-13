"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { House, LayoutGrid, LogOut, ShieldCheck, SlidersHorizontal, type LucideIcon } from "lucide-react";
import { CountBadge } from "@/components/ui/badge";
import { cx } from "@/lib/cx";
import { AdminLogo } from "./admin-logo";
import { paths } from "@/lib/paths";
import { adminSignOut } from "@/lib/data/admin-actions";

/** Admin Sidebar (super-admin.md → Admin Sidebar). 248 wide, ink. */

const NAV: { href: string; label: string; icon: LucideIcon; exact?: boolean; badge?: boolean }[] = [
  { href: paths.admin.home, label: "Overview", icon: LayoutGrid, exact: true },
  { href: paths.admin.restaurants, label: "Restaurants", icon: House, badge: true },
  { href: paths.admin.settings, label: "Settings", icon: SlidersHorizontal },
];

export function AdminSidebar({ name, newRestaurants }: { name: string; newRestaurants: number }) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, startSignOut] = useTransition();
  const firstName = name.split(" ")[0];
  return (
    <aside className="sticky top-0 flex h-dvh w-[248px] shrink-0 flex-col bg-ink p-4 text-white">
      <div className="px-1 py-2">
        <AdminLogo />
      </div>
      <hr className="my-4 border-white/8" />
      <nav className="flex flex-col gap-1">
        {NAV.map(({ href, label, icon: Icon, exact, badge }) => {
          const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cx(
                "flex h-10 items-center gap-3 rounded-[10px] px-3 text-[15px] transition",
                active ? "bg-white/10 font-semibold text-white" : "font-medium text-white/80 hover:bg-white/5",
              )}
            >
              <Icon size={18} strokeWidth={2} aria-hidden />
              <span className="flex-1">{label}</span>
              {badge && newRestaurants > 0 && <CountBadge>{newRestaurants} new</CountBadge>}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex items-center gap-2.5 p-2">
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-pill bg-terracotta text-sm font-bold">
          {firstName.slice(0, 1)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold">{firstName}</span>
          <span className="flex items-center gap-1 text-xs font-medium text-white/55">
            <ShieldCheck size={11} strokeWidth={2.25} aria-hidden />
            Super admin
          </span>
        </span>
        <button
          type="button"
          aria-label="Log out"
          title="Log out"
          disabled={signingOut}
          onClick={() =>
            startSignOut(async () => {
              await adminSignOut();
              router.push(paths.admin.login);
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
