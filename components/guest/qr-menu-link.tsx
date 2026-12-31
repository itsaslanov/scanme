"use client";

import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import { GUEST_LANGUAGE_COOKIE } from "@/lib/i18n/guest-language-cookie";
import { isSupportedLanguage } from "@/lib/i18n/languages";
import { paths } from "@/lib/paths";

const subscribe = () => () => {};

/** The guest's remembered menu language, read from the browser cookie. */
function rememberedLanguage(): string | null {
  if (typeof document === "undefined") return null;
  const prefix = `${GUEST_LANGUAGE_COOKIE}=`;
  const entry = document.cookie.split("; ").find((part) => part.startsWith(prefix));
  const value = entry?.slice(prefix.length);
  return isSupportedLanguage(value) ? value : null;
}

const serverLanguage = () => null;

/**
 * Table-card link from /qr to the guest menu. The server renders the plain
 * /menu/<slug> link (cacheable, no cookie read); in the browser it upgrades to
 * /menu/<slug>/<lang> when a language is remembered, skipping the proxy
 * redirect, and prefetches the full cached menu for an instant click.
 */
export function QrMenuLink({
  slug,
  ariaLabel,
  className,
  children,
}: {
  slug: string;
  ariaLabel: string;
  className?: string;
  children: ReactNode;
}) {
  const lang = useSyncExternalStore(subscribe, rememberedLanguage, serverLanguage);
  const href = lang ? paths.guest.menu(slug, lang) : paths.guest.restaurant(slug);

  return (
    <Link href={href} prefetch={true} aria-label={ariaLabel} className={className}>
      {children}
    </Link>
  );
}
