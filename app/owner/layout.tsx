import "../globals.css";
import { fontVariables } from "../fonts";
import type { Metadata } from "next";
import { Toaster } from "@/components/ui/toast";

/** Owner panel root (app.<root>). Korean UI. */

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
      </body>
    </html>
  );
}
