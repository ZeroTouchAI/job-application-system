"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BellI } from "./jbicons";

interface Note {
  key: string;
  text: string;
  href: string;
  tone: string;
}

const SEEN = "joby-seen-notes";
/** Reminders the user clicked: gone for good on this device. */
const DONE = "joby-done-notes";

/** Bell beside the Dark button: pulses while there are reminders you haven't opened. */
export default function NotificationBell() {
  const pathname = usePathname();
  const [items, setItems] = useState<Note[]>([]);
  const [seen, setSeen] = useState<string[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      setSeen(JSON.parse(localStorage.getItem(SEEN) || "[]"));
      setDone(JSON.parse(localStorage.getItem(DONE) || "[]"));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const load = () =>
      fetch("/api/notifications")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => d && setItems(d.items || []))
        .catch(() => {});
    load();
    window.addEventListener("joby-refresh", load);
    return () => window.removeEventListener("joby-refresh", load);
  }, [pathname]);

  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const shown = items.filter((i) => !done.includes(i.key));
  const unread = shown.filter((i) => !seen.includes(i.key)).length;

  function dismiss(key: string) {
    const next = [...done, key].slice(-500);
    setDone(next);
    setOpen(false);
    try {
      localStorage.setItem(DONE, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }

  function toggle() {
    setOpen((v) => !v);
    if (!open && unread) {
      const next = Array.from(new Set([...seen, ...shown.map((i) => i.key)])).slice(-500);
      setSeen(next);
      try {
        localStorage.setItem(SEEN, JSON.stringify(next));
      } catch {
        /* ignore */
      }
    }
  }

  return (
    <div className="jb-bell-wrap" ref={ref}>
      <button
        className={`jb-theme jb-bell${unread ? " ring" : ""}`}
        onClick={toggle}
        aria-label={unread ? `${unread} new reminders` : "Reminders"}
        title="Reminders"
      >
        <BellI width={18} height={18} />
        {unread > 0 && <span className="jb-bell-count">{unread > 9 ? "9+" : unread}</span>}
      </button>
      {open && (
        <div className="jb-bell-menu" role="dialog" aria-label="Reminders">
          <div className="jb-bell-head">Reminders</div>
          {shown.length === 0 && <div className="jb-bell-empty">You&apos;re all caught up.</div>}
          {shown.map((n) => (
            <Link key={n.key} href={n.href} className={`jb-bell-item tone-${n.tone}`} onClick={() => dismiss(n.key)}>
              {n.text}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
