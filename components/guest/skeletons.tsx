/**
 * Loading shells for guest routes: shown instantly on navigation while the
 * route's own data (cookie, params, menu) streams in.
 */
export function ScreenSkeleton({ variant = "list" }: { variant?: "list" | "language" | "dark" }) {
  if (variant === "dark") return <div className="min-h-dvh bg-forest" aria-busy="true" />;
  if (variant === "language") {
    return (
      <div className="flex min-h-dvh animate-pulse flex-col" aria-busy="true">
        <div className="relative h-[290px] shrink-0 overflow-hidden bg-forest pt-[calc(env(safe-area-inset-top)+28px)]">
          <div className="relative flex flex-col items-center">
            <div className="size-16 rounded-pill bg-white/15" />
            <div className="mt-4 h-7 w-44 rounded-small bg-white/20" />
            <div className="mt-3 h-7 w-24 rounded-pill bg-white/15" />
          </div>
        </div>
        <div className="relative -mt-7 flex flex-1 flex-col rounded-t-sheet bg-background px-5 pt-6 pb-[calc(env(safe-area-inset-bottom)+24px)]">
          <div className="h-4 w-28 rounded-small bg-sand" />
          <div className="mt-3 h-8 w-52 rounded-small bg-sand" />
          <div className="mt-3 h-4 w-64 max-w-full rounded-small bg-sand" />
          <div className="mt-5 grid grid-cols-3 gap-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-20 rounded-card bg-sand" />
            ))}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-dvh animate-pulse px-5 pt-[calc(env(safe-area-inset-top)+16px)]" aria-busy="true">
      <div className="h-8 w-48 rounded-small bg-sand" />
      <div className="mt-2 h-4 w-32 rounded-small bg-sand" />
      <div className="mt-5 h-12 rounded-card-sm bg-sand" />
      <div className="mt-6 space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-32 rounded-card bg-sand" />
        ))}
      </div>
    </div>
  );
}
