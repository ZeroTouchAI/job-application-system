"use client";

import { useState } from "react";
import { refreshFrame } from "./AppFrame";

/**
 * "Clear all" for one section (Browse, Interested, Passed, Applied and its
 * filters, Removed). Cleared jobs are hidden everywhere and never come back
 * in the job search.
 */
export default function ClearAllButton({
  view,
  status,
  count,
  what,
  onDone,
}: {
  view: string;
  status?: string | null;
  count: number;
  what: string;
  onDone: () => void;
}) {
  const [busy, setBusy] = useState(false);
  if (count === 0) return null;

  async function clear() {
    if (!window.confirm(`Clear all ${what}? This can't be undone.`)) return;
    setBusy(true);
    try {
      const params = new URLSearchParams({ view });
      if (status) params.set("status", status);
      const res = await fetch(`/api/queue?${params}`, { method: "DELETE" });
      if (!res.ok) throw new Error(String(res.status));
      onDone();
      refreshFrame();
    } catch {
      window.alert("Couldn't clear the list. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button className="jb-btn jb-btn-outline jb-btn-danger" disabled={busy} onClick={clear}>
      {busy ? "Clearing…" : "Clear all"}
    </button>
  );
}
