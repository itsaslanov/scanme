import "../globals.css";
import { fontVariables } from "../fonts";
import type { Metadata } from "next";
import { Toaster } from "@/components/ui/toast";

/** Super admin root (admin.<root>). English UI. */

export const metadata: Metadata = {
  title: "Oaziz Menu · Admin",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="min-h-dvh">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
