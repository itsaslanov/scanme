"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

/** "Try again" on 09 · Back soon: reloads the page. */
export function ReloadButton({ label }: { label: string }) {
  return (
    <Button size="lg" icon={RefreshCw} fullWidth onClick={() => window.location.reload()}>
      {label}
    </Button>
  );
}
