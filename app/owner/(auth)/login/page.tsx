import type { Metadata } from "next";
import { LoginForm } from "@/components/owner/auth/login-form";

export const metadata: Metadata = { title: "로그인 · Oaziz Menu" };

/** A · Login. */
export default function OwnerLoginPage() {
  return <LoginForm />;
}
