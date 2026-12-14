import { Suspense } from "react";
import { OwnerSidebar } from "@/components/owner/sidebar";
import { OwnerI18n } from "@/components/owner/owner-i18n";
import { getOwnerMenu, getOwnerSession } from "@/lib/data/owner";
import { initials } from "@/lib/format";

/**
 * App shell for B–E: owner sidebar + content. The sidebar and every page check
 * the owner session themselves (getOwnerSession → /owner/login when signed out).
 */
export default function OwnerPanelLayout({ children }: { children: React.ReactNode }) {
  const sidebarShell = <div className="sticky top-0 h-dvh w-[248px] shrink-0 bg-forest" />;
  return (
    <div className="flex min-h-dvh min-w-[1100px]">
      {/* The UI language is a cookie: read once here, inside the boundary, for the sidebar and every page. */}
      <Suspense fallback={sidebarShell}>
        <OwnerI18n>
          <Suspense fallback={sidebarShell}>
            <Sidebar />
          </Suspense>
          <main className="min-w-0 flex-1 px-8 pt-7 pb-10">
            {/* Pages read the session cookie, so they stream in behind this boundary. */}
            <Suspense>{children}</Suspense>
          </main>
        </OwnerI18n>
      </Suspense>
    </div>
  );
}

async function Sidebar() {
  const { user, restaurant } = await getOwnerSession();
  const menu = await getOwnerMenu();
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
