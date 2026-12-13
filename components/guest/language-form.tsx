"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { saveGuestLanguage } from "@/lib/i18n/guest-language-actions";
import { paths } from "@/lib/paths";

/**
 * Wraps a language button: saves the choice (cookie, server action), then
 * moves to the menu with the Next router, so the page never reloads.
 */
export function LanguageForm({
  slug,
  lang,
  className,
  children,
}: {
  slug: string;
  lang: string;
  className?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  return (
    <form
      className={className}
      action={async () => {
        const r = await saveGuestLanguage(lang);
        if (r.ok) router.push(paths.guest.menu(slug));
      }}
    >
      {children}
    </form>
  );
}
