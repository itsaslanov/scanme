import Image from "next/image";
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

/** "또는" divider between two line rules. */
export function OrDivider({ label = "또는" }: { label?: string }) {
  return (
    <div className="my-5 flex items-center gap-3 text-xs font-medium text-muted">
      <span className="h-px flex-1 bg-line" />
      {label}
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

/** "Google로 계속하기": secondary large button with the Google G. */
export function GoogleButton({ label = "Google로 계속하기" }: { label?: string }) {
  return (
    <button
      type="button"
      // TODO(better-auth): signIn.social({ provider: "google" })
      className="inline-flex h-[54px] w-full items-center justify-center gap-2 rounded-card-sm border border-line bg-surface text-base font-bold text-ink transition hover:bg-sand"
    >
      <Image src="/brand/google.svg" alt="" width={18} height={18} unoptimized />
      {label}
    </button>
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
