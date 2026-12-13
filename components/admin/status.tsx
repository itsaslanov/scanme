import { StatusBadge } from "@/components/ui/badge";
import type { AdminRestaurantStatus } from "@/lib/data/admin";

/** Restaurant status badge in the admin: Active · No menu yet · Suspended. */
export function RestaurantStatusBadge({ status }: { status: AdminRestaurantStatus }) {
  if (status === "active") return <StatusBadge tone="success">Active</StatusBadge>;
  if (status === "no-menu") return <StatusBadge tone="warning">No menu yet</StatusBadge>;
  return <StatusBadge tone="danger">Suspended</StatusBadge>;
}

/** Initials avatar (cream; sand + muted when suspended). */
export function RestaurantAvatar({
  initials,
  suspended,
  size = 36,
}: {
  initials: string;
  suspended?: boolean;
  size?: 36 | 48;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center font-extrabold ${
        suspended ? "bg-sand text-muted" : "bg-cream text-ink"
      } ${size === 48 ? "size-12 rounded-input text-base" : "size-9 rounded-[10px] text-[13px]"}`}
    >
      {initials}
    </span>
  );
}
