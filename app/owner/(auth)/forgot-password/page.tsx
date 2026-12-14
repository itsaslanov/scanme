import type { Metadata } from "next";
import { getOwnerT } from "@/lib/i18n/owner/server";
import { ForgotForm } from "@/components/owner/auth/forgot-form";

/** Title in the owner's language (the layout already reads the language cookie, so this renders per request). */
export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getOwnerT())("meta.forgot")} · Oaziz Menu` };
}

/** A3 · Forgot password. */
export default function OwnerForgotPasswordPage() {
  return <ForgotForm />;
}
