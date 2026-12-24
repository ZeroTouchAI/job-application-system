"use client";

import { useEffect, useState } from "react";
import { APIFY_SIGNUP, GROQ_SIGNUP } from "../../lib/affiliates";
import { Dots } from "../components/materials";

type Hints = { groq: string | null; apify: string | null };

/**
 * MyJoby is free because each person uses their own free accounts:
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
    steps: React.ReactNode[],
    value: string,
    set: (v: string) => void
  ) => (
    <div className="jb-field full">
      <label htmlFor={`key-${which}`}>
        {title}{" "}
        {hints[which] ? (
          <span className="jb-key-saved">&#10003; Connected ({hints[which]})</span>
        ) : (
          <span className="jb-muted">Not connected</span>
        )}
      </label>
      <div className="jb-hint">{what}</div>
      <ol className="jb-key-steps">
        {steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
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
          {busy === which ? <>Checking<Dots /></> : "Save"}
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
    <div className="jb-panel">
      <p className="jb-muted" style={{ marginTop: 0 }}>
        Your keys are stored encrypted and only used for your account.
      </p>
      {msg && <div className={msg.ok ? "jb-notice" : "jb-error"}>{msg.text}</div>}
      <div className="jb-form-grid">
        {row(
          "groq",
          "Groq key (needed to write resumes and cover letters)",
          "Free, no credit card. Takes about a minute.",
          [
            <>Open <a className="jb-link" href={GROQ_SIGNUP} target="_blank" rel="noreferrer">console.groq.com/keys</a> (opens in a new tab).</>,
            <>Sign in or sign up. &ldquo;Continue with Google&rdquo; is the quickest.</>,
            <>Click <b>Create API Key</b>, type the name <b>MyJoby</b>, then click <b>Submit</b>.</>,
            <>Click the copy button next to the key. It starts with <code>gsk_</code> and is only shown once.</>,
            <>Paste it in the box below and click <b>Save</b>.</>,
          ],
          groq,
          setGroq
        )}
        {row(
          "apify",
          "Apify token (optional: adds Indeed and LinkedIn jobs)",
          "Apify's free plan includes $5 of credit a month, which covers MyJoby's nightly search. Indeed and LinkedIn don't allow scraping in their terms, so this is your choice.",
          [
            <>Create a free account at <a className="jb-link" href={APIFY_SIGNUP} target="_blank" rel="noreferrer">apify.com</a> (no credit card needed).</>,
            <>In the Apify Console, click <b>Settings</b> at the bottom of the left menu, then the <b>API &amp; Integrations</b> tab.</>,
            <>Copy your <b>Personal API token</b> (or click <b>+ Create new token</b> and name it <b>MyJoby</b>). It starts with <code>apify_api_</code>.</>,
            <>Paste it in the box below and click <b>Save</b>.</>,
          ],
          apify,
          setApify
        )}
      </div>
    </div>
  );
}
