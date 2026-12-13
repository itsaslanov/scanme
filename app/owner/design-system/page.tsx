import { notFound } from "next/navigation";
import { Showcase } from "@/components/dev/showcase";

/** Dev-only component board: /owner/design-system. */
export default function DesignSystemPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Showcase />;
}
