import type { ReactNode } from "react";

/** White auth card (420 wide, radius 24, padding 34) + muted footer line under it. */
export function AuthCard({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  return (
    <>
      <div className="rounded-[24px] bg-surface p-[34px] shadow-floating">{children}</div>
      <p className="mt-8 text-center text-[13px] font-medium text-white/45">{footer}</p>
    </>
  );
}
