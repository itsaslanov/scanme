import Link from "next/link";
import { Suspense } from "react";
import { getOwnerMenu, getOwnerSession } from "@/lib/data/owner";

/** App shell for B–E: owner sidebar + content. Auth check goes here with Better Auth. */
export default function OwnerPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <aside className="w-[248px] shrink-0 bg-emerald-950 p-4 text-white">
        <p className="font-bold">Oaziz Menu</p>
        <Suspense fallback={null}>
          <SidebarRestaurant />
        </Suspense>
      </aside>
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}

async function SidebarRestaurant() {
  const { user, restaurant } = await getOwnerSession();
  const menu = await getOwnerMenu(restaurant.id);
  return (
    <>
      <p className="mt-4">
        {restaurant.name} · <span className="text-xs">{restaurant.areaLabel}</span>
      </p>
      <nav className="mt-6 flex flex-col gap-2">
        <Link href="/menu">메뉴 ({menu.stats.dishCount})</Link>
        <Link href="/qr">QR 코드</Link>
        <Link href="/restaurant">매장 정보</Link>
        <Link href="/settings">설정</Link>
      </nav>
      <p className="mt-6 text-sm">{user.name}</p>
    </>
  );
}
