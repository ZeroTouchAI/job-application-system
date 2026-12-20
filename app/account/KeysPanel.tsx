"use client";

import { useEffect, useState } from "react";
import { APIFY_SIGNUP, GROQ_SIGNUP } from "../../lib/affiliates";

type Hints = { groq: string | null; apify: string | null };

/**
 * Joby is free because each person uses their own free accounts:
 * Groq writes the resumes, Apify (optional) adds Indeed and LinkedIn jobs.
 */
export default function KeysPanel() {
  const [hints, setHints] = useState<Hints>({ groq: null, apify: null });
  const [groq, setGroq] = useState("");
  const [apify, setApify] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/account/keys")
      .then((r) => r.json())
      .then((d) => setHints({ groq: d.groq ?? null, apify: d.apify ?? null }))
      .catch(() => {});
  }, []);

  async function save(which: "groq" | "apify", value: string) {
    setBusy(which);
    setMsg(null);
    try {
      const res = await fetch("/api/account/keys", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [which]: value }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setHints({ groq: d.groq ?? null, apify: d.apify ?? null });
      which === "groq" ? setGroq("") : setApify("");
      setMsg({ ok: true, text: value ? "Key checked and saved." : "Key removed." });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message || "Couldn't save that. Try again." });
    } finally {
      setBusy(null);
    }
  }

  const row = (
    which: "groq" | "apify",
    title: string,
    what: string,
    link: string,
    linkText: string,
    value: string,
    set: (v: string) => void
  ) => (
    <div className="jb-field full">
      <label htmlFor={`key-${which}`}>
        {title} {hints[which] ? <span className="jb-muted">(saved {hints[which]})</span> : null}
      </label>
      <div className="jb-hint" style={{ marginBottom: 6 }}>
        {what}{" "}
        <a className="jb-link" href={link} target="_blank" rel="noreferrer">
          {linkText}
        </a>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input
          id={`key-${which}`}
          type="password"
          autoComplete="off"
          value={value}
          onChange={(e) => set(e.target.value)}
          placeholder={hints[which] ? "Paste a new key to replace it" : "Paste your key"}
          style={{ flex: "1 1 260px" }}
        />
        <button className="jb-btn jb-btn-primary" disabled={!value.trim() || busy !== null} onClick={() => save(which, value)}>
          {busy === which ? "Checking..." : "Save"}
        </button>
        {hints[which] && (
          <button className="jb-btn jb-btn-outline jb-btn-danger" disabled={busy !== null} onClick={() => save(which, "")}>
            Remove
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="jb-panel" style={{ marginTop: 18 }}>
      <h2 style={{ marginTop: 0 }}>Your keys</h2>
      <p className="jb-muted" style={{ marginTop: 0 }}>
        Joby is free because it runs on your own free accounts. Your keys are stored encrypted and only
        used for your account.
      </p>
      {msg && <div className={msg.ok ? "jb-notice" : "jb-error"}>{msg.text}</div>}
      <div className="jb-form-grid">
        {row(
          "groq",
          "Groq key (needed to write resumes and cover letters)",
          "Free, no credit card. Sign in, click Create API Key, copy it here.",
          GROQ_SIGNUP,
          "Get a free Groq key",
          groq,
          setGroq
        )}
        {row(
          "apify",
          "Apify token (optional: adds Indeed and LinkedIn jobs)",
          "Apify's free plan includes $5 of credit a month, which covers Joby's nightly search. Indeed and LinkedIn don't allow scraping in their terms, so this is your choice. Find the token under Settings > API & Integrations.",
          APIFY_SIGNUP,
          "Create a free Apify account",
          apify,
          setApify
        )}
      </div>
    </div>
  );
}
