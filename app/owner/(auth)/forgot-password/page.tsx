import type { Metadata } from "next";
import { ForgotForm } from "@/components/owner/auth/forgot-form";

export const metadata: Metadata = { title: "비밀번호 재설정 · Oaziz Menu" };

/** A3 · Forgot password. */
export default function OwnerForgotPasswordPage() {
  return <ForgotForm />;
}
