import { notFound } from "next/navigation";
import { GuestPatterns } from "@/components/dev/showcase";

/** Dev-only: guest patterns alone at phone width, for screenshot checks. */
export default function GuestPatternsPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <GuestPatterns />;
}
