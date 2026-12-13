import { QrCode } from "lucide-react";
import { EmptyState } from "@/components/guest/empty-state";

/** menu.<root>/ with no restaurant slug: guests only land here by mistyping. Not in Figma. */
export default function GuestHome() {
  return (
    <main className="flex min-h-dvh flex-col justify-center">
      <EmptyState
        icon={QrCode}
        title="Scan the QR code on your table"
        body="Each restaurant has its own menu link. Scan the code at your table to open it."
        className="pt-0"
      />
    </main>
  );
}
