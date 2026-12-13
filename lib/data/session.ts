import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { adminAuth, ownerAuth } from "@/lib/auth";
import { paths } from "@/lib/paths";

/**
 * Who is signed in, read from the Better Auth session cookie. Reads the request,
 * so anything that calls these must sit inside <Suspense> (Cache Components).
 * Deduplicated per request with React cache(), keyed by the cookie string.
 *
 * The cookie comes from cookies(), not headers(): when a server action swaps
 * the session (2-step setup, password change), the page re-render in the same
 * request must see the new cookie, and only cookies() reflects that.
 *
 * The require* versions redirect to the app's login when nobody (or the wrong
 * role) is signed in; server actions call them too, so they authorize
 * themselves instead of trusting the page.
 */

export interface SignedIn {
  userId: string;
  sessionId: string;
}

/** The request's cookies as they are now, including any set earlier in this server action. */
async function currentCookie(): Promise<string> {
  return (await cookies()).toString();
}

// getSession only needs the cookie, so the cookie string is the whole cache key.
const ownerSignIn = cache(async (cookie: string): Promise<SignedIn | null> => {
  const s = await ownerAuth.api.getSession({ headers: new Headers({ cookie }) });
  if (!s || s.user.role !== "owner") return null;
  return { userId: s.user.id, sessionId: s.session.id };
});

const adminSignIn = cache(async (cookie: string): Promise<SignedIn | null> => {
  const s = await adminAuth.api.getSession({ headers: new Headers({ cookie }) });
  if (!s || s.user.role !== "admin") return null;
  return { userId: s.user.id, sessionId: s.session.id };
});

export async function getOwnerSignIn(): Promise<SignedIn | null> {
  return ownerSignIn(await currentCookie());
}

export async function getAdminSignIn(): Promise<SignedIn | null> {
  return adminSignIn(await currentCookie());
}

export async function requireOwner(): Promise<SignedIn> {
  const s = await getOwnerSignIn();
  if (!s) redirect(paths.owner.login);
  return s;
}

export async function requireAdmin(): Promise<SignedIn> {
  const s = await getAdminSignIn();
  if (!s) redirect(paths.admin.login);
  return s;
}
