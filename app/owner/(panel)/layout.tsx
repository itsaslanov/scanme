import { Suspense } from "react";
import { OwnerSidebar } from "@/components/owner/sidebar";
import { getOwnerMenu, getOwnerSession } from "@/lib/data/owner";
import { initials } from "@/lib/format";

/** App shell for B–E: owner sidebar + content. Auth check goes here with Better Auth. */
export default function OwnerPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh min-w-[1100px]">
      <Suspense fallback={<div className="sticky top-0 h-dvh w-[248px] shrink-0 bg-forest" />}>
        <Sidebar />
      </Suspense>
      <main className="min-w-0 flex-1 px-8 pt-7 pb-10">{children}</main>
    </div>
  );
}

async function Sidebar() {
  const { user, restaurant } = await getOwnerSession();
  const menu = await getOwnerMenu(restaurant.id);
  return (
    <OwnerSidebar
      restaurantName={restaurant.name}
      areaLabel={restaurant.areaLabel}
      initials={initials(restaurant.latinName)}
      dishCount={menu.stats.dishCount}
      userName={user.name}
    />
  );
}
