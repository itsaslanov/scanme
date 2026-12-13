import { getAdminOverview } from "@/lib/data/admin";
import { DataDump, Placeholder } from "@/components/dev/placeholder";

/** C · Overview. */
export default async function AdminOverviewPage() {
  const overview = await getAdminOverview();
  return (
    <Placeholder screen="C · Overview" spec="super-admin.md → C">
      <p>Here&apos;s how Oaziz Menu is doing across all restaurants.</p>
      <DataDump data={overview} />
    </Placeholder>
  );
}
