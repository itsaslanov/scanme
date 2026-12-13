import { AdminLogo } from "@/components/admin/admin-logo";

/** Admin auth layout (super-admin.md → Auth layout): ink background, logo, centered card. */
export default function AdminAuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-ink px-4 py-12">
      <span aria-hidden className="absolute -top-[140px] -left-[140px] size-[520px] rounded-pill bg-decor-warm" />
      <span aria-hidden className="absolute -right-[140px] -bottom-[160px] size-[520px] rounded-pill bg-decor-ink" />
      <div className="relative flex w-full flex-col items-center">
        <AdminLogo size="lg" />
        <div className="mt-7 w-full max-w-[420px]">{children}</div>
      </div>
    </div>
  );
}
