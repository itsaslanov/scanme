import type { NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { ADMIN_COOKIE_PREFIX, OWNER_COOKIE_PREFIX } from "@/lib/auth";
import { parseMenuEvent, recordMenuEvent } from "@/lib/data/events";
import { clientIp, consume, LIMITS } from "@/lib/rate-limit";

/**
 * POST /api/events: guest menu analytics (scan, view, add, shown), sent by
 * the browser with navigator.sendBeacon (lib/client/track.ts). Answers 204
 * with no body; the guest page never waits on it.
 */

const MAX_BODY = 1_000;
const noContent = () => new Response(null, { status: 204 });

export async function POST(request: NextRequest) {
  // Owners and admins checking a menu shouldn't count as guests.
  if (
    getSessionCookie(request, { cookiePrefix: OWNER_COOKIE_PREFIX }) ||
    getSessionCookie(request, { cookiePrefix: ADMIN_COOKIE_PREFIX })
  ) {
    return noContent();
  }

  const text = await request.text();
  if (text.length > MAX_BODY) return new Response(null, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  const event = parseMenuEvent(body);
  if (!event) return new Response(null, { status: 400 });

  if (await consume(LIMITS.menuEventsIp, await clientIp())) return new Response(null, { status: 429 });
  if (!(await recordMenuEvent(event))) return new Response(null, { status: 404 });
  return noContent();
}
