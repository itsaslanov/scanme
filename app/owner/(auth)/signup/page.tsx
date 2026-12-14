import type { Metadata } from "next";
import { getOwnerT } from "@/lib/i18n/owner/server";
import { SignupForm } from "@/components/owner/auth/signup-form";

/** Title in the owner's language (the layout already reads the language cookie, so this renders per request). */
export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getOwnerT())("meta.signup")} · Oaziz Menu` };
}

/** A2 · Sign up. */
export default function OwnerSignupPage() {
  return <SignupForm />;
}
