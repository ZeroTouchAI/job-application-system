"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";

const COLORS = ["#5b43e6", "#22c55e", "#f59e0b", "#ec4899", "#06b6d4", "#ef4444"];

/** Run-search-now result. New jobs get a celebration; none or errors get a calm card. */
export default function FoundModal({ count, message, onClose }: { count: number; message: string; onClose: () => void }) {
  const win = count > 0;
  const bits = useMemo(
    () =>
      Array.from({ length: win ? 70 : 0 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        dur: 1.8 + Math.random() * 1.4,
        rot: Math.random() * 360,
        color: COLORS[i % COLORS.length],
      })),
    [win]
  );
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      {bits.map((b, i) => (
        <i
          key={i}
          className="jb-confetti"
          style={{ left: `${b.left}%`, background: b.color, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s`, transform: `rotate(${b.rot}deg)` }}
        />
      ))}
      <div className="modal-card jb-found" onClick={(e) => e.stopPropagation()} role="dialog" aria-live="polite">
        <div className="jb-found-emoji" aria-hidden="true">{win ? "🎉" : "🔎"}</div>
        {win ? (
          <>
            <h2>
              {count} new job{count === 1 ? "" : "s"} found!
            </h2>
            <p>Fresh matches are waiting for you. Swipe through them before someone else applies.</p>
            <div className="jb-found-actions">
              <Link href="/dashboard" className="jb-btn jb-btn-primary" onClick={onClose}>
                👍 Show me
              </Link>
              <button className="jb-btn jb-btn-outline" onClick={onClose}>
                Later
              </button>
            </div>
          </>
        ) : (
          <>
            <h2>{message}</h2>
            <div className="jb-found-actions">
              <button className="jb-btn jb-btn-primary" onClick={onClose}>
                OK
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
