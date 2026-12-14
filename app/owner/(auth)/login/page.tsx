import type { Metadata } from "next";
import { getOwnerT } from "@/lib/i18n/owner/server";
import { LoginForm } from "@/components/owner/auth/login-form";

/** Title in the owner's language (the layout already reads the language cookie, so this renders per request). */
export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getOwnerT())("meta.login")} · Oaziz Menu` };
}

/** A · Login. */
export default function OwnerLoginPage() {
  return <LoginForm />;
}
