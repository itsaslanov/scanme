import { ScreenSkeleton } from "@/components/guest/skeletons";

/** Instant loading shell for the menu (/menu/<slug>/<lang>). */
export default function MenuLoading() {
  return <ScreenSkeleton variant="list" />;
}
