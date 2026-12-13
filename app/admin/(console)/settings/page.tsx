import type { Metadata } from "next";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/owner/panel-skeleton";
import { AdminSettingsScreen } from "@/components/admin/settings/admin-settings-screen";
import { getAdminSettings } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Settings · Oaziz Menu Admin" };

/** E · Settings. */
export default function AdminSettingsPage() {
  // The session read streams behind this boundary, so navigating here shows the shell at once.
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  return <AdminSettingsScreen settings={await getAdminSettings()} />;
}
