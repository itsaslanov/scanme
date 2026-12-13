import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Admin sign in · Oaziz Menu" };

/** A · Admin login. */
export default function AdminLoginPage() {
  return <AdminLoginForm />;
}
