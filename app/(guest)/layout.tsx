import "../globals.css";
import { fontVariables } from "../fonts";
import type { ReactNode } from "react";
import { SpeedInsights } from "@vercel/speed-insights/next";

/**
 * Guest root (/qr and /menu): one document for both, so clicking a table card
 * is a client-side transition instead of a full page reload. Each section keeps
 * its own metadata/viewport in its nested layout.
 */
export default function GuestRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="min-h-dvh bg-background">
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}
