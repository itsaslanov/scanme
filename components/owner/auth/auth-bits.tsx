import Link from "next/link";
import type { ReactNode } from "react";

/** Form title + subtitle (32/700, 14/500 muted). */
export function AuthTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-[32px] leading-tight font-bold tracking-[-0.02em] text-ink">{title}</h1>
      <p className="mt-1.5 text-sm font-medium text-muted">{subtitle}</p>
    </div>
  );
}

/** "처음이신가요? 회원가입" */
export function AuthFooter({ text, link, href }: { text: string; link: string; href: string }) {
  return (
    <p className="mt-5 text-center text-[13px] font-medium text-muted">
      {text}{" "}
      <Link href={href} className="font-bold text-terracotta hover:underline">
        {link}
      </Link>
    </p>
  );
}

export function FormError({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="mt-4 rounded-input bg-danger-soft px-3.5 py-2.5 text-[13px] font-medium text-danger">
      {children}
    </p>
  );
}
