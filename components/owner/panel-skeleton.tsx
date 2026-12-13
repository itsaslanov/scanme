/**
 * Loading shell for owner and admin pages: shown at once on navigation while
 * the page's session and data stream in. Same frame as PageHeader + two cards.
 */
export function PanelSkeleton() {
  return (
    <div className="animate-pulse" aria-busy="true">
      <div className="mb-6">
        <div className="h-8 w-40 rounded-small bg-sand" />
        <div className="mt-2.5 h-4 w-72 rounded-small bg-sand" />
      </div>
      <div className="flex items-start gap-5">
        <div className="h-[420px] min-w-0 flex-1 rounded-card bg-sand" />
        <div className="h-[300px] w-[380px] shrink-0 rounded-card bg-sand" />
      </div>
    </div>
  );
}
