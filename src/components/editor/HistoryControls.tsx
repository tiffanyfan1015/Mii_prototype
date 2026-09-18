"use client";

import { useEffect } from "react";
import { useStore } from "zustand";
import { createEditHistory } from "@/lib/editHistory";

export default function HistoryControls<T>({ history, scope }: { history: ReturnType<typeof createEditHistory<T>>; scope: "avatar" | "share" }) {
  const canUndo = useStore(history, (state) => state.past.length > 0);
  const canRedo = useStore(history, (state) => state.future.length > 0);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.altKey || !(event.ctrlKey || event.metaKey)) return;
      if (scope === "avatar" && document.querySelector(".share-overlay")) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest('textarea, input:not([type="range"]):not([type="color"]):not([type="checkbox"]):not([type="radio"]), [contenteditable="true"]'))) return;
      const key = event.key.toLowerCase();
      if (key !== "z" && key !== "y") return;
      event.preventDefault();
      if (key === "y" || event.shiftKey) history.getState().redo();
      else history.getState().undo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [history, scope]);
  return <div className="history-controls" role="group" aria-label={scope === "share" ? "分享畫布復原" : "角色造型復原"}>
    <button type="button" disabled={!canUndo} onClick={() => history.getState().undo()} title="Ctrl+Z / ⌘Z">↶ 復原</button>
    <button type="button" disabled={!canRedo} onClick={() => history.getState().redo()} title="Ctrl+Shift+Z / Ctrl+Y / ⌘⇧Z">↷ 重做</button>
  </div>;
}
