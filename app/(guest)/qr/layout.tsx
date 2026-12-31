import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

/** /qr: the test page with every restaurant's table card (page.tsx). */

export const metadata: Metadata = {
  title: "Restaurant QR codes · Oaziz Menu",
  // A test page listing every restaurant: keep it out of search results.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function QrLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
