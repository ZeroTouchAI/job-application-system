"use client";

import { useState } from "react";

const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const PRESETS: [string, number][] = [
  ["Last 7 days", 7],
  ["Last 30 days", 30],
  ["This month", 0],
  ["All time", -1],
];

/** Pick a date range, then download every job MyJoby found in it as a CSV for Excel. */
export default function DownloadModal({ onClose }: { onClose: () => void }) {
  const today = new Date();
  const monthAgo = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 29);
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
      a.download = `myjoby-jobs-${from}-to-${to}.csv`;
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
      <div className="modal-card jb-prep" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480 }}>
        <div className="modal-header">
          <h2>Download job list</h2>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            &times;
          </button>
        </div>
        <p className="jb-dl-lead">
          Every job MyJoby found for you in these dates: date found, title, company, location, work mode, date posted
          and link. Opens in Excel or Google Sheets, ready for EI reports and recruiters.
        </p>
        <div className="jb-dl-chips">
          {PRESETS.map(([label, days]) => {
            const f = days === 0 ? ymd(new Date(today.getFullYear(), today.getMonth(), 1)) : days < 0 ? "2020-01-01" : ymd(new Date(today.getFullYear(), today.getMonth(), today.getDate() - days + 1));
            const on = from === f && to === ymd(today);
            return (
              <button key={label} className={`jb-dl-chip${on ? " on" : ""}`} onClick={() => { setFrom(f); setTo(ymd(today)); setError(""); }}>
                {label}
              </button>
            );
          })}
        </div>
        <div className="jb-dl-range">
          <label className="jb-dl-field">
            <span>From</span>
            <input type="date" value={from} max={to} onChange={(e) => { setFrom(e.target.value); setError(""); }} />
          </label>
          <span className="jb-dl-arrow" aria-hidden="true">→</span>
          <label className="jb-dl-field">
            <span>To</span>
            <input type="date" value={to} min={from} max={ymd(today)} onChange={(e) => { setTo(e.target.value); setError(""); }} />
          </label>
        </div>
        {error && <p className="jb-dl-error">{error}</p>}
        <button className="jb-btn jb-btn-primary jb-dl-go" onClick={download} disabled={busy}>
          {busy ? "Preparing…" : "Download job list"}
        </button>
      </div>
    </div>
  );
}
