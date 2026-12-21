"use client";

import { useState } from "react";

const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Pick a date range, then download every job Joby found in it as a CSV for Excel. */
export default function DownloadModal({ onClose }: { onClose: () => void }) {
  const today = new Date();
  const monthAgo = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
  const [from, setFrom] = useState(ymd(monthAgo));
  const [to, setTo] = useState(ymd(today));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function download() {
    if (!from || !to || from > to) {
      setError("Pick a start date on or before the end date.");
      return;
    }
    setBusy(true);
    setError("");
    // Whole days in the user's own timezone: from 00:00 on the first day to 00:00 after the last.
    const start = new Date(`${from}T00:00`);
    const end = new Date(`${to}T00:00`);
    end.setDate(end.getDate() + 1);
    try {
      const res = await fetch(`/api/jobs/export?from=${start.toISOString()}&to=${end.toISOString()}`);
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error || "Download failed. Try again.");
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = `joby-jobs-${from}-to-${to}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Download failed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card jb-prep" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
        <div className="modal-header">
          <h2>Download job list</h2>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            &times;
          </button>
        </div>
        <p style={{ marginTop: 0 }}>
          Every job Joby found for you between these dates, with its status and the date you applied. It opens in
          Excel or Google Sheets, ready for EI reports or recruiters.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", margin: "12px 0" }}>
          <label style={{ display: "grid", gap: 4, flex: 1 }}>
            From
            <input type="date" value={from} max={to} onChange={(e) => { setFrom(e.target.value); setError(""); }} />
          </label>
          <label style={{ display: "grid", gap: 4, flex: 1 }}>
            To
            <input type="date" value={to} min={from} onChange={(e) => { setTo(e.target.value); setError(""); }} />
          </label>
        </div>
        {error && <p style={{ color: "#c0392b", margin: "0 0 8px" }}>{error}</p>}
        <button className="jb-btn jb-btn-primary" onClick={download} disabled={busy}>
          {busy ? "Preparing…" : "Download"}
        </button>
      </div>
    </div>
  );
}
