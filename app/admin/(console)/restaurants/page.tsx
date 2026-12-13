import type { Metadata } from "next";
import { Suspense } from "react";
import { RestaurantsScreen } from "@/components/admin/restaurants/restaurants-screen";
import {
  getRestaurantDetail,
  listRestaurants,
  type AdminRestaurantStatus,
} from "@/lib/data/admin";
import { appUrl, hostFor } from "@/lib/hosts";

export const metadata: Metadata = { title: "Restaurants · Oaziz Menu Admin" };

const STATUSES: AdminRestaurantStatus[] = ["active", "no-menu", "suspended"];

function one(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

/** D · Restaurants. ?status= filters, ?q= searches, ?page= paginates, ?id= opens the side panel. */
export default function AdminRestaurantsPage({ searchParams }: PageProps<"/admin/restaurants">) {
  return (
    <Suspense fallback={null}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: Pick<PageProps<"/admin/restaurants">, "searchParams">) {
  const sp = await searchParams;
  const status = STATUSES.find((s) => s === one(sp.status));
  const q = one(sp.q)?.trim() || undefined;
  const page = Number(one(sp.page)) || 1;
  const id = one(sp.id);

  const [list, detail] = await Promise.all([
    listRestaurants({ status, query: q, page }),
    id ? getRestaurantDetail(id) : Promise.resolve(null),
  ]);

  return (
    <RestaurantsScreen
      list={list}
      query={{ status, q, page: list.page, id: detail?.id }}
      detail={detail}
      guestMenuBase={appUrl("menu", "").replace(/\/$/, "")}
      displayMenuBase={hostFor("menu")}
    />
  );
}
