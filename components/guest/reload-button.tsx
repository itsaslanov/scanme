"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";

/**
 * "Try again" on 09 · Back soon. Re-renders the route on the server through
 * the Next router (no full page reload): once maintenance is off, the menu
 * comes back in place.
 */
export function ReloadButton({ label }: { label: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      size="lg"
      icon={RefreshCw}
      fullWidth
      disabled={pending}
      onClick={() => startTransition(() => router.refresh())}
    >
      {label}
    </Button>
  );
}
