/**
 * Loading shells for guest routes: shown instantly on navigation while the
 * route's own data (cookie, params, menu) streams in.
 */
export function ScreenSkeleton({ variant = "list" }: { variant?: "list" | "dark" | "blank" }) {
  if (variant === "dark") return <div className="min-h-dvh bg-forest" aria-busy="true" />;
  if (variant === "blank") return <div className="min-h-dvh" aria-busy="true" />;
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
