import type { Metadata } from "next";
import { SignupForm } from "@/components/owner/auth/signup-form";

export const metadata: Metadata = { title: "매장 등록 · Oaziz Menu" };

/** A2 · Sign up. */
export default function OwnerSignupPage() {
  return <SignupForm />;
}
