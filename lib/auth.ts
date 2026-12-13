import "server-only";
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { twoFactor } from "better-auth/plugins/two-factor";
import { prisma } from "@/lib/db";
import { absoluteUrl, paths, SITE_URL } from "@/lib/paths";

/**
 * Better Auth, as two instances over the same tables:
 *
 *   ownerAuth  /owner sign-in: email + password, sign-up, password reset.
 *   adminAuth  /admin sign-in: email + password, no sign-up, 2-step codes (TOTP).
 *
 * Each sets its own cookie (prefix "oaziz-owner" / "oaziz-admin"), so being
 * signed in to one app never signs you in to the other. Both are only called
 * from server code (server actions and pages) through `auth.api.*`; there is no
 * /api/auth route. The nextCookies() plugin writes the cookies from server actions.
 *
 * Role is checked by the callers (lib/data/session.ts and the sign-in actions):
 * Better Auth itself does not know owners from admins.
 */

export const OWNER_COOKIE_PREFIX = "oaziz-owner";
export const ADMIN_COOKIE_PREFIX = "oaziz-admin";

/** Reset links live 30 minutes (the forgot-password screen says so). */
const RESET_TOKEN_SECONDS = 30 * 60;

function shared(cookiePrefix: string) {
  return {
    appName: "Oaziz Menu",
    baseURL: SITE_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: prismaAdapter(prisma, { provider: "postgresql", transaction: true }),
    advanced: { cookiePrefix },
    user: {
      additionalFields: {
        role: { type: ["owner", "admin"] as Array<"owner" | "admin">, required: false, defaultValue: "owner", input: false },
      },
    },
    session: {
      additionalFields: {
        location: { type: "string", required: false, input: false },
      },
    },
    databaseHooks: {
      session: {
        create: {
          // Admin Settings → "Active sessions" shows a city. Vercel sends it as a header.
          before: async (session, ctx) => {
            const city = ctx?.headers?.get("x-vercel-ip-city");
            return { data: { ...session, location: city ? safeDecode(city) : null } };
          },
        },
      },
    },
  } satisfies BetterAuthOptions;
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export const ownerAuth = betterAuth({
  ...shared(OWNER_COOKIE_PREFIX),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    revokeSessionsOnPasswordReset: true,
    resetPasswordTokenExpiresIn: RESET_TOKEN_SECONDS,
    // No email service yet: the link goes to the server log. Swap for Resend (or similar) later.
    sendResetPassword: async ({ user, token }) => {
      const url = absoluteUrl(`${paths.owner.resetPassword}?token=${encodeURIComponent(token)}`);
      console.info(`[auth] Password reset link for ${user.email}: ${url}`);
    },
    onPasswordReset: async ({ user }) => {
      await prisma.user.update({ where: { id: user.id }, data: { passwordChangedAt: new Date() } });
    },
  },
  plugins: [nextCookies()],
});

export const adminAuth = betterAuth({
  ...shared(ADMIN_COOKIE_PREFIX),
  // Admins are created by the seed (and later by invites), never by sign-up.
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 8 },
  plugins: [twoFactor({ issuer: "Oaziz Menu Admin" }), nextCookies()],
});
