import "../globals.css";
import { fontVariables } from "../fonts";
import type { Metadata } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Toaster } from "@/components/ui/toast";

/**
 * Owner panel root (/owner). Korean or English UI (lib/i18n/owner): the layouts
 * below read the language cookie inside <Suspense> and set <html lang> on the client.
 */

export const metadata: Metadata = {
  title: "Oaziz Menu · 사장님",
  robots: { index: false },
};

export default function OwnerRootLayout({ children }: LayoutProps<"/owner">) {
  return (
    <html lang="ko" className={fontVariables}>
      <body className="min-h-dvh">
        {children}
        <Toaster />
        <SpeedInsights />
      </body>
    </html>
  );
}
