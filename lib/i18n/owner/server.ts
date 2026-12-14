import "server-only";
import { cookies } from "next/headers";
import { DEFAULT_OWNER_LOCALE, isOwnerLocale, OWNER_LOCALE_COOKIE, ownerT, type OwnerLocale, type OwnerT } from "./index";

/**
 * The owner's UI language, from the cookie. Reads the request: call it inside
 * <Suspense> (owner pages already are, they read the session too) or in a
 * server action.
 */
export async function getOwnerLocale(): Promise<OwnerLocale> {
  const value = (await cookies()).get(OWNER_LOCALE_COOKIE)?.value;
  return isOwnerLocale(value) ? value : DEFAULT_OWNER_LOCALE;
}

/** t() in the owner's language, for server components, metadata and action messages. */
export async function getOwnerT(): Promise<OwnerT> {
  return ownerT(await getOwnerLocale());
}
