import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetForm } from "@/components/owner/auth/reset-form";

export const metadata: Metadata = { title: "새 비밀번호 · Oaziz Menu" };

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
