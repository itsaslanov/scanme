/**
 * Table card colours (owner-panel.md → C → "카드 색상"). A plain module, not
 * "use client": server components (the /qr page) import this list, and a value
 * imported from a client module would only be a reference there, not the array.
 */
export const CARD_COLORS = ["forest", "terracotta", "cream", "ink"] as const;
export type CardColor = (typeof CARD_COLORS)[number];
