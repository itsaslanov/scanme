import type { ReactNode } from "react";

/** Owner page header: title (28/700), subtitle (14/500 muted), actions right. */
export function PageHeader({
  title,
  subtitle,
  actions,
  variant = "owner",
}: {
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  /** owner: 28/700 (Korean heading). admin: Display at 30/800. */
  variant?: "owner" | "admin";
}) {
  return (
    <header className="mb-6 flex items-start justify-between gap-6">
      <div className="min-w-0">
        <h1
          className={
            variant === "owner"
              ? "text-[28px] leading-tight font-bold tracking-[-0.01em] text-ink"
              : "text-[30px] leading-tight font-extrabold tracking-[-0.025em] text-ink"
          }
        >
          {title}
        </h1>
        {subtitle && <p className="mt-1.5 text-sm font-medium text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2.5">{actions}</div>}
    </header>
  );
}

/** Owner content card: surface, radius 20, line border, padding 24. */
export function Card({
  title,
  subtitle,
  action,
  className = "",
  children,
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`rounded-card border border-line bg-surface p-6 ${className}`}>
      {(title || action) && (
        <div className="flex items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-lg font-bold text-ink">{title}</h2>}
            {subtitle && <p className="mt-1 text-[13px] font-medium text-muted">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
