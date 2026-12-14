import "../globals.css";
import { fontVariables } from "../fonts";
import type { Metadata, Viewport } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";

/** Guest app root (/menu). Mobile-first; centered 430 px column on wide screens. */

export const metadata: Metadata = {
  title: "Oaziz Menu",
  description: "Restaurant menu in your language",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function GuestRootLayout({ children }: LayoutProps<"/menu">) {
  // lang is the demo default; the guest's language is set per page once dictionaries exist.
  return (
    <html lang="en" className={fontVariables}>
      <body className="min-h-dvh">
        <div className="mx-auto min-h-dvh w-full max-w-[430px]">{children}</div>
        <SpeedInsights />
      </body>
    </html>
  );
}
