import type { Metadata } from "next";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/owner/panel-skeleton";
import { OverviewScreen } from "@/components/admin/overview/overview-screen";
import { getAdminOverview, getAdminSession, type OverviewRange } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Overview · Oaziz Menu Admin" };

const RANGES: OverviewRange[] = ["7d", "30d", "all"];

/** C · Overview. ?range=7d|all (default 30 days). */
export default function AdminOverviewPage({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  const sp = await searchParams;
  const range = RANGES.find((r) => r === sp.range) ?? "30d";
  const [data, admin] = await Promise.all([getAdminOverview(range), getAdminSession()]);
  return <OverviewScreen data={data} adminName={admin.name} />;
}
