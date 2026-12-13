import { Pause, Wrench } from "lucide-react";
import { t, type Messages } from "@/lib/i18n";
import { EmptyState } from "./empty-state";
import { ReloadButton } from "./reload-button";

/** 08 · Menu unavailable (suspended) and 09 · Back soon (maintenance). */
export function StatusScreen({
  kind,
  messages: m,
}: {
  kind: "suspended" | "maintenance";
  messages: Messages;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <main className="flex flex-1 flex-col justify-center">
        {kind === "suspended" ? (
          <EmptyState
            icon={Pause}
            iconClassName="bg-warning-soft text-warning"
            title={t(m, "unavailable.title")}
            body={t(m, "unavailable.body")}
            className="pt-0"
          />
        ) : (
          <EmptyState
            icon={Wrench}
            iconSize={34}
            iconClassName="bg-cream text-forest"
            title={t(m, "backSoon.title")}
            body={t(m, "backSoon.body")}
            className="pt-0"
          >
            <div className="mt-7 w-full px-[10px]">
              <ReloadButton label={t(m, "backSoon.tryAgain")} />
            </div>
          </EmptyState>
        )}
      </main>
      <p className="pb-[calc(env(safe-area-inset-bottom)+32px)] text-center text-xs font-semibold text-muted/70">
        {t(m, "poweredBy")}
      </p>
    </div>
  );
}
