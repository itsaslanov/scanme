import Link from "next/link";
import { Placeholder } from "@/components/dev/placeholder";

/** B · 2-step code. */
export default function AdminVerifyPage() {
  return (
    <Placeholder screen="B · Enter your code" spec="super-admin.md → B">
      <p>Open your authenticator app and type the 6-digit code.</p>
      <nav className="flex gap-4 underline">
        <Link href="/">Verify and sign in (demo)</Link>
        <Link href="/login">Back to sign in</Link>
      </nav>
    </Placeholder>
  );
}
