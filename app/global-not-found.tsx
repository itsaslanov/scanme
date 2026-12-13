import "./globals.css";
import { fontVariables } from "./fonts";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Not found · Oaziz Menu",
};

/** URLs that match no route on any of the three hosts. */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVariables}>
      <body className="grid min-h-dvh place-items-center p-8 text-center">
        <div>
          <h1 className="text-2xl font-extrabold">Page not found</h1>
          <p className="mt-2 text-sm text-muted">Oaziz Menu</p>
        </div>
      </body>
    </html>
  );
}
