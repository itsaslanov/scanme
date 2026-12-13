import type { Metadata } from "next";
import { AdminVerifyForm } from "@/components/admin/verify-form";

export const metadata: Metadata = { title: "Enter your code · Oaziz Menu" };

/** B · 2-step code. */
export default function AdminVerifyPage() {
  return <AdminVerifyForm />;
}
