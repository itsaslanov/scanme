"use client";

import { useState } from "react";

/**
 * Minimal HTML5 drag-to-reorder for vertical lists. Returns props for each
 * row; calls `onMove(fromId, toId)` when a row is dropped on another.
 * Mouse only (desktop owner panel); keyboard reordering is a follow-up.
 */
export function useDragOrder(onMove: (fromId: string, toId: string) => void) {
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);

  const rowProps = (id: string, enabled = true) =>
    enabled
      ? {
          draggable: true,
          onDragStart: (e: React.DragEvent) => {
            setDragging(id);
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", id);
          },
          onDragOver: (e: React.DragEvent) => {
            if (!dragging || dragging === id) return;
            e.preventDefault();
            e.dataTransfer.dropEffect = "move";
            setOver(id);
          },
          onDragLeave: () => setOver((o) => (o === id ? null : o)),
          onDrop: (e: React.DragEvent) => {
            e.preventDefault();
            if (dragging && dragging !== id) onMove(dragging, id);
            setDragging(null);
            setOver(null);
          },
          onDragEnd: () => {
            setDragging(null);
            setOver(null);
          },
        }
      : {};

  return { rowProps, dragging, over };
}

/** Move `fromId` to the position of `toId` within `ids`. */
export function moveId(ids: string[], fromId: string, toId: string): string[] {
  const next = ids.filter((id) => id !== fromId);
  const at = next.indexOf(toId);
  const fromIndex = ids.indexOf(fromId);
  const toIndex = ids.indexOf(toId);
  // Dropping downward lands after the target, upward lands before it.
  next.splice(fromIndex < toIndex ? at + 1 : at, 0, fromId);
  return next;
}
