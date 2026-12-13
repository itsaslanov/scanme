import Link from "next/link";
import { Suspense } from "react";
import { getAdminSession } from "@/lib/data/admin";

/** App shell for C–E: admin sidebar + content. Admin role + 2FA check goes here with Better Auth. */
export default function AdminConsoleLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <aside className="w-[248px] shrink-0 bg-neutral-900 p-4 text-white">
        <p className="font-extrabold">Oaziz Menu</p>
        <p className="text-[10px] font-bold tracking-widest">ADMIN CONSOLE</p>
        <nav className="mt-6 flex flex-col gap-2">
          <Link href="/">Overview</Link>
          <Link href="/restaurants">Restaurants</Link>
          <Link href="/settings">Settings</Link>
        </nav>
        <Suspense fallback={null}>
          <AdminName />
        </Suspense>
      </aside>
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}

async function AdminName() {
  const admin = await getAdminSession();
  return <p className="mt-6 text-sm">{admin.name.split(" ")[0]} · Super admin</p>;
}
