import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

/** Guest menu (/menu). Mobile-first; centered 430 px column on wide screens. */

export const metadata: Metadata = {
  title: "Oaziz Menu",
  description: "Restaurant menu in your language",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function GuestMenuLayout({ children }: { children: ReactNode }) {
  return <div className="mx-auto min-h-dvh w-full max-w-[430px]">{children}</div>;
}
