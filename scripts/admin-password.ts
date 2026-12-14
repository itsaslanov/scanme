/**
 * Reset a super admin's password. There is no email service yet, so this is
 * how an admin who lost their password (or their 2-step phone) gets back in.
 *
 *   npm run admin:password -- <email>                 new password, saved to a file
 *   npm run admin:password -- <email> --disable-2fa   also turn 2-step verification off
 *   npm run admin:password -- <email> --print         show the password here instead of a file
 *
 * It sets a new random password (24 letters and digits), signs the admin out
 * on every device and clears their login limit. The password goes to a new file
 * in your home folder (on the Desktop when there is one), never to the terminal
 * unless you pass --print. Copy it to a password manager, then delete the file.
 *
 * Runs against the database in DATABASE_URL. Admins only: owners reset their
 * password from the login page.
 */
import "dotenv/config";
import { randomInt, randomUUID } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { hashPassword } from "better-auth/crypto";
import { prisma } from "@/lib/db";
import { absoluteUrl, paths } from "@/lib/paths";

const USAGE = "Usage: npm run admin:password -- <admin email> [--disable-2fa] [--print]";

/** 24 letters and digits with at least one capital, lower-case letter and digit (admin rule: 10+ with a number). */
function strongPassword(length = 24): string {
  const sets = ["ABCDEFGHJKLMNPQRSTUVWXYZ", "abcdefghijkmnpqrstuvwxyz", "23456789"];
  const all = sets.join("");
  const chars = sets.map((s) => s[randomInt(s.length)]);
  while (chars.length < length) chars.push(all[randomInt(all.length)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

/** A new file name that doesn't exist yet, on the Desktop if there is one. */
function outputFile(): string {
  const desktop = join(homedir(), "Desktop");
  const dir = existsSync(desktop) ? desktop : homedir();
  const stamp = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, "");
  return join(dir, `oaziz-admin-login-${stamp}.txt`);
}

async function main() {
  const args = process.argv.slice(2);
  const email = args.find((a) => !a.startsWith("--"))?.trim().toLowerCase();
  const disable2fa = args.includes("--disable-2fa");
  const print = args.includes("--print");
  const unknown = args.filter((a) => a.startsWith("--") && a !== "--disable-2fa" && a !== "--print");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || unknown.length) {
    console.error(USAGE);
    process.exitCode = 1;
    return;
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.role !== "admin") {
    // Same answer either way: this tool never says which emails have accounts.
    console.error(`No admin account with the email ${email}. Owners reset their password from the login page.`);
    process.exitCode = 1;
    return;
  }

  const password = strongPassword();
  const hash = await hashPassword(password);
  const credential = await prisma.account.findFirst({ where: { userId: user.id, providerId: "credential" } });

  const [, sessions] = await prisma.$transaction([
    credential
      ? prisma.account.update({ where: { id: credential.id }, data: { password: hash } })
      : // An admin made without a password (e.g. by hand): give them one, as Better Auth would.
        prisma.account.create({
          data: { id: randomUUID(), userId: user.id, accountId: user.id, providerId: "credential", password: hash },
        }),
    prisma.session.deleteMany({ where: { userId: user.id } }),
    prisma.rateLimit.deleteMany({ where: { key: `login-email:${email}` } }),
    prisma.user.update({
      where: { id: user.id },
      data: { passwordChangedAt: new Date(), ...(disable2fa ? { twoFactorEnabled: false } : {}) },
    }),
    ...(disable2fa ? [prisma.twoFactor.deleteMany({ where: { userId: user.id } })] : []),
  ]);

  const lines = [
    "Oaziz Menu super admin login",
    "",
    `URL:      ${absoluteUrl(paths.admin.login)}`,
    `Email:    ${email}`,
    `Password: ${password}`,
    "",
    "Copy the password into your password manager, then delete this file.",
    "",
  ];
  console.log(`New password set for ${email}. Signed out of ${sessions.count} device(s).`);
  if (disable2fa) console.log("2-step verification is off: turn it on again in Settings → Security.");
  else if (user.twoFactorEnabled) console.log("2-step verification is still on (add --disable-2fa if the phone is lost).");

  if (print) {
    console.log(`Password: ${password}`);
  } else {
    const file = outputFile();
    writeFileSync(file, lines.join("\r\n"), { flag: "wx", mode: 0o600 });
    console.log(`Saved to ${file}`);
  }
  console.log("A running dev server may show the old 'password changed' date until it restarts.");
}

main()
  .catch((e) => {
    console.error("Failed:", e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
