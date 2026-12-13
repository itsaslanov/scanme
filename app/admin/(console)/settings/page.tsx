import type { Metadata } from "next";
import { AdminSettingsScreen } from "@/components/admin/settings/admin-settings-screen";
import { getAdminSettings } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Settings · Oaziz Menu Admin" };

/** E · Settings. */
export default async function AdminSettingsPage() {
  return <AdminSettingsScreen settings={await getAdminSettings()} />;
}
