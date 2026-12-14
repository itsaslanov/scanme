import "../globals.css";
import { fontVariables } from "../fonts";
import type { Metadata, Viewport } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";

/** /qr root: the test page with every restaurant's table card (app/qr/page.tsx). */

export const metadata: Metadata = {
  title: "Restaurant QR codes · Oaziz Menu",
  // A test page listing every restaurant: keep it out of search results.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function QrRootLayout({ children }: LayoutProps<"/qr">) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="min-h-dvh bg-background">
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}
