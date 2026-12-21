"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Usage = { connected: boolean; used?: number; limit?: number; left?: number; resetsAt?: string | null; error?: string };

/** Right-rail block: how much free Apify credit is left this month. */
export default function ApifyCredits() {
  const [u, setU] = useState<Usage | null>(null);
  useEffect(() => {
    const load = () =>
      fetch("/api/account/apify-usage")
        .then((r) => (r.ok ? r.json() : null))
        .then(setU)
        .catch(() => {});
    load();
    window.addEventListener("joby-refresh", load);
    return () => window.removeEventListener("joby-refresh", load);
  }, []);

  const pct = u?.limit ? Math.min(100, Math.round(((u.left ?? 0) / u.limit) * 100)) : 0;
  return (
    <div className="jb-card jb-credits">
      <div className="jb-credits-head">
        <span>Apify credits this month</span>
        {u?.connected && !u.error && <b>${(u.left ?? 0).toFixed(2)} left</b>}
      </div>
      {u?.connected && (
        <a className="jb-credits-add" href="https://console.apify.com/billing" target="_blank" rel="noreferrer">
          + Add more credits on Apify
        </a>
      )}
      {!u ? (
        <p className="jb-credits-note">Checking…</p>
      ) : !u.connected ? (
        <p className="jb-credits-note">
          Not available yet. <Link href="/keys">Add your Apify key</Link> to search Indeed and LinkedIn.
        </p>
      ) : u.error ? (
        <p className="jb-credits-note">{u.error}</p>
      ) : (
        <>
          <div className="jb-credits-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${pct}%` }} className={pct < 20 ? "low" : ""} />
          </div>
          <p className="jb-credits-note">
            ${(u.used ?? 0).toFixed(2)} of ${(u.limit ?? 5).toFixed(2)} used
            {u.resetsAt && ` · resets ${new Date(u.resetsAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`}
          </p>
        </>
      )}
    </div>
  );
}
