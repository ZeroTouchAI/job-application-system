"use client";

import { useCallback, useEffect, useState } from "react";
import ClearAllButton from "../components/ClearAllButton";
import { JobLogo, LocationLine } from "../components/jobui";
import { usePaged } from "../components/Pager";

interface Item {
  id: string;
  title: string;
  company: string;
  location: string | null;
  remote: boolean;
  salaryText: string | null;
  logoUrl: string | null;
  workMode: string | null;
}

export default function RemovedPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { pageItems, pager } = usePaged(items, 8);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/queue?view=removed");
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      setItems((await res.json()).items || []);
    } catch {
      setError("Couldn't load your removed jobs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <div className="jb-page-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div>
          <h1>Removed Jobs</h1>
          <p>Jobs you removed from Interested, Passed or Applied. Clear them out when you&apos;re done.</p>
        </div>
        <ClearAllButton view="removed" count={items.length} what={`${items.length} removed jobs`} onDone={load} />
      </div>

      {error && <div className="jb-error">{error}</div>}
      {loading && <div className="jb-empty-row">Loading…</div>}
      {!loading && items.length === 0 && <div className="jb-empty-row">Nothing removed. All clean.</div>}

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
          </div>
        ))}
      </div>
      {pager}
    </div>
  );
}
