import { getAdminSession } from "@/lib/data/admin";
import { setMaintenanceMode } from "@/lib/data/admin-actions";
import { getPlatformSettings } from "@/lib/data/platform";
import { DataDump, Placeholder } from "@/components/dev/placeholder";

/** E · Settings. */
export default async function AdminSettingsPage() {
  const admin = await getAdminSession();
  const platform = await getPlatformSettings();
  return (
    <Placeholder screen="E · Settings" spec="super-admin.md → E">
      <p>Your admin account, security and platform rules.</p>
      <DataDump data={{ profile: { name: admin.name, email: admin.email }, platform }} />
      <form action={setMaintenanceMode.bind(null, !platform.maintenanceMode)}>
        <button className="rounded border px-3 py-1">
          Maintenance mode: {platform.maintenanceMode ? "ON → turn off" : "OFF → turn on"}
        </button>
      </form>
    </Placeholder>
  );
}
