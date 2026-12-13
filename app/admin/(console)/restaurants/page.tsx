import Link from "next/link";
import { Suspense } from "react";
import {
  getRestaurantDetail,
  listRestaurants,
  type AdminRestaurantStatus,
} from "@/lib/data/admin";
import { setRestaurantStatus } from "@/lib/data/admin-actions";
import { formatDate, formatNumber, initials } from "@/lib/format";
import { DataDump, Placeholder } from "@/components/dev/placeholder";

/** D · Restaurants. ?status= filters, ?q= searches, ?page= paginates, ?id= opens the side panel. */
export default function AdminRestaurantsPage(props: PageProps<"/admin/restaurants">) {
  return (
    <Placeholder screen="D · Restaurants" spec="super-admin.md → D">
      <Suspense fallback={<p>Loading…</p>}>
        <RestaurantsContent searchParams={props.searchParams} />
      </Suspense>
    </Placeholder>
  );
}

const STATUSES: AdminRestaurantStatus[] = ["active", "no-menu", "suspended"];

function one(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

async function RestaurantsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const statusParam = one(sp.status);
  const status = STATUSES.find((s) => s === statusParam);
  const list = await listRestaurants({
    status,
    query: one(sp.q),
    page: Number(one(sp.page)) || 1,
  });
  const id = one(sp.id);
  const detail = id ? await getRestaurantDetail(id) : null;

  return (
    <>
      <p className="flex gap-3 text-sm">
        <Link href="/restaurants">All {list.counts.all}</Link>
        <Link href="/restaurants?status=active">Active {list.counts.active}</Link>
        <Link href="/restaurants?status=no-menu">No menu yet {list.counts["no-menu"]}</Link>
        <Link href="/restaurants?status=suspended">Suspended {list.counts.suspended}</Link>
      </p>
      <ul className="divide-y rounded-lg border">
        {list.rows.map((r) => (
          <li key={r.id} className="flex justify-between p-2">
            <Link href={`/restaurants?id=${r.id}`}>
              <b>
                [{initials(r.name)}] {r.name}
              </b>{" "}
              <span className="text-xs">
                {r.originalName} · {r.areaLabel}
              </span>
            </Link>
            <span className="text-sm">
              {r.ownerEmail} · {r.dishCount} · {formatNumber(r.scans30d)} · {r.status}
            </span>
          </li>
        ))}
      </ul>
      <p className="text-sm">
        Page {list.page} of {list.pageCount} · {list.total} total
      </p>
      {detail && (
        <div className="space-y-2 rounded-lg border p-3">
          <DataDump data={{ ...detail, joined: formatDate(detail.createdAt) }} />
          <form
            action={setRestaurantStatus.bind(
              null,
              detail.id,
              detail.status === "suspended" ? "active" : "suspended",
            )}
          >
            <button className="rounded border px-3 py-1">
              {detail.status === "suspended" ? "Unsuspend restaurant" : "Suspend restaurant"}
            </button>
          </form>
        </div>
      )}
    </>
  );
}
