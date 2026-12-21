"use client";
import ClearAllButton from "../components/ClearAllButton";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { refreshFrame } from "../components/AppFrame";
import { JobLogo, LocationLine } from "../components/jobui";
import { usePaged } from "../components/Pager";

interface Item {
  id: string;
  matchScore: number;
  title: string;
  company: string;
  location: string | null;
  remote: boolean;
  sourceLabel: string;
  applyUrl: string | null;
  salaryText: string | null;
  logoUrl: string | null;
  workMode: string | null;
}

export default function PassedPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const { pageItems, pager } = usePaged(items, 8);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/queue?view=passed");
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      setItems((await res.json()).items || []);
    } catch {
      setError("Couldn't load your passed jobs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function move(id: string, status: string) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/jobs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(String(res.status));
      await load();
      refreshFrame();
    } catch {
      setError("Couldn't move that job. Try again.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="jb-page-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div>
          <h1>Passed Jobs</h1>
          <p>Jobs you passed on. Changed your mind? Move one back to Interested.</p>
        </div>
        <ClearAllButton view="passed" count={items.length} what={`${items.length} passed jobs`} onDone={load} />
      </div>

      {error && <div className="jb-error">{error}</div>}
      {loading && <div className="jb-empty-row">Loading…</div>}

      {!loading && items.length === 0 && (
        <div className="jb-empty-row">
          You haven&apos;t passed on anything yet.{" "}
          <Link href="/dashboard" className="jb-link">
            Start swiping
          </Link>
        </div>
      )}

      <div className="jb-rows">
        {pageItems.map((item) => (
          <div className="jb-row jb-row-passed" key={item.id}>
            <JobLogo company={item.company} logoUrl={item.logoUrl} />
            <div className="jb-row-main">
              <div className="jb-row-title">{item.title}</div>
              <div className="jb-row-sub">{item.company}</div>
            </div>
            <div className="jb-row-info">
              <LocationLine location={item.location} mode={item.workMode ?? (item.remote ? "remote" : null)} />
              <span className="jb-row-pay">{item.salaryText || <span className="jb-muted">Pay not listed</span>}</span>
            </div>
            <div className="jb-row-actions">
              {item.applyUrl && (
                <a className="jb-btn jb-btn-outline jb-btn-sm" href={item.applyUrl} target="_blank" rel="noreferrer">
                  View
                </a>
              )}
              <button
                className="jb-btn jb-btn-primary jb-btn-sm"
                disabled={busyId === item.id}
                onClick={() => move(item.id, "queued")}
              >
                Move to Interested
              </button>
              <button
                className="jb-btn jb-btn-outline jb-btn-danger jb-btn-sm"
                disabled={busyId === item.id}
                onClick={() => move(item.id, "removed")}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      {pager}
    </div>
  );
}
