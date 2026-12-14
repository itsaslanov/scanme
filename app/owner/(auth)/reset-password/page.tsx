import type { Metadata } from "next";
import { getOwnerT } from "@/lib/i18n/owner/server";
import { Suspense } from "react";
import { ResetForm } from "@/components/owner/auth/reset-form";

/** Title in the owner's language (the layout already reads the language cookie, so this renders per request). */
export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getOwnerT())("meta.reset")} · Oaziz Menu` };
}

/** A4 · New password, opened from the reset link (?token=…). */
export default function OwnerResetPasswordPage({ searchParams }: PageProps<"/owner/reset-password">) {
  return (
    <Suspense>
      <Reset searchParams={searchParams} />
    </Suspense>
  );
}

async function Reset({ searchParams }: Pick<PageProps<"/owner/reset-password">, "searchParams">) {
  const { token } = await searchParams;
  return <ResetForm token={typeof token === "string" ? token : ""} />;
}
