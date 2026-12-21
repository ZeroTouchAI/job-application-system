"use client";

import { useEffect, useState } from "react";

/** Page numbers to show: first, last, and a window around the current page. */
export function pageWindow(current: number, total: number): (number | "…")[] {
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}

/** Splits a list already in memory into pages of `size`; returns this page's items and the page buttons. */
export function usePaged<T>(items: T[], size: number, noun = "jobs") {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(items.length / size));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);
  const p = Math.min(page, totalPages);
  const go = (n: number) => {
    setPage(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  /** Jump to the page holding item number `index` (0-based), without scrolling to the top. */
  const showIndex = (index: number) => setPage(Math.floor(index / size) + 1);
  const pager =
    items.length > size ? (
      <div className="jb-pager-row">
        <nav className="jb-pager" aria-label="Pages">
          <button disabled={p <= 1} onClick={() => go(p - 1)} aria-label="Previous page">
            &lsaquo;
          </button>
          {pageWindow(p, totalPages).map((n, i) =>
            n === "…" ? (
              <span key={`gap-${i}`}>…</span>
            ) : (
              <button key={n} className={n === p ? "on" : ""} onClick={() => go(n)} aria-current={n === p ? "page" : undefined}>
                {n}
              </button>
            )
          )}
          <button disabled={p >= totalPages} onClick={() => go(p + 1)} aria-label="Next page">
            &rsaquo;
          </button>
        </nav>
        <span className="jb-muted">
          Showing {(p - 1) * size + 1}&ndash;{Math.min(p * size, items.length)} of {items.length} {noun}
        </span>
      </div>
    ) : null;
  return { pageItems: items.slice((p - 1) * size, p * size), pager, showIndex };
}
