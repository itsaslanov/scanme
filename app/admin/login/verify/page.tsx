import { Placeholder } from "@/components/dev/placeholder";

/** B · 2-step code. */
export default function AdminVerifyPage() {
  return (
    <Placeholder screen="B · Enter your code" spec="super-admin.md → B">
      <p>Open your authenticator app and type the 6-digit code.</p>
      <nav className="flex gap-4 underline">
        <a href="/">Verify and sign in (demo)</a>
        <a href="/login">Back to sign in</a>
      </nav>
    </Placeholder>
  );
}
