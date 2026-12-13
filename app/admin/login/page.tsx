import Link from "next/link";
import { appUrl } from "@/lib/hosts";
import { Placeholder } from "@/components/dev/placeholder";

/** A · Admin login. */
export default function AdminLoginPage() {
  return (
    <Placeholder screen="A · Admin sign in" spec="super-admin.md → A">
      <p>For the Oaziz Menu team only.</p>
      <nav className="flex gap-4 underline">
        <Link href="/login/verify">Continue (demo)</Link>
        {/* Different host: a full page load is required. */}
        <a href={appUrl("owner", "/login")}>Go to owner sign in</a>
      </nav>
    </Placeholder>
  );
}
