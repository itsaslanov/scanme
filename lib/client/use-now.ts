"use client";

import { useSyncExternalStore } from "react";

/**
 * Current time, refreshed every minute. null during server render and
 * hydration, so time-dependent text never causes a hydration mismatch.
 */
const MINUTE = 60_000;

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, MINUTE / 4);
  return () => clearInterval(id);
}

// Snapshot must be stable between calls: whole minutes only.
const getSnapshot = () => Math.floor(Date.now() / MINUTE);
const getServerSnapshot = () => null;

export function useNow(): Date | null {
  const minute = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return minute === null ? null : new Date(minute * MINUTE);
}
