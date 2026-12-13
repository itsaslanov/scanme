import { Suspense } from "react";
import { AdminSidebar } from "@/components/admin/sidebar";
import { getAdminShell } from "@/lib/data/admin";

/**
 * App shell for C–E: admin sidebar + content. The sidebar and every page check
 * the admin session themselves (requireAdmin → /admin/login when signed out).
 */
export default function AdminConsoleLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh min-w-[1100px]">
      <Suspense fallback={<div className="sticky top-0 h-dvh w-[248px] shrink-0 bg-ink" />}>
        <Sidebar />
      </Suspense>
      <main className="min-w-0 flex-1 px-8 pt-7 pb-10">
        {/* Pages read the session cookie, so they stream in behind this boundary. */}
        <Suspense>{children}</Suspense>
      </main>
    </div>
  );
}

async function Sidebar() {
  const shell = await getAdminShell();
  return <AdminSidebar name={shell.name} newRestaurants={shell.newRestaurants} />;
}
