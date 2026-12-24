"use client";

import { useEffect, useState } from "react";
import { STANDARD_ANSWERS, customKey, isStandardKey } from "../../lib/answers";
import { PlusI, TrashI } from "../components/jbicons";
import { Dots } from "../components/materials";
import "../answers.css";

interface Row {
  key: string;
  label: string;
  value: string;
}

export default function AnswersPage() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [custom, setCustom] = useState<{ key: string; label: string }[]>([]);
  const [newLabel, setNewLabel] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/answers")
      .then((r) => {
        if (r.status === 401) {
          window.location.href = "/login";
          throw new Error("auth");
        }
        return r.json();
      })
      .then((d: { answers: Row[] }) => {
        const v: Record<string, string> = {};
        const c: { key: string; label: string }[] = [];
        for (const a of d.answers || []) {
          v[a.key] = a.value;
          if (!isStandardKey(a.key)) c.push({ key: a.key, label: a.label });
        }
        setValues(v);
        setCustom(c);
      })
      .catch(() => setError("Couldn't load your saved answers."))
      .finally(() => setLoading(false));
  }, []);

  function addCustom() {
    const label = newLabel.trim();
    if (!label) return;
    const key = customKey(label);
    if (STANDARD_ANSWERS.some((a) => a.key === key) || custom.some((c) => c.key === key)) {
      setError("You already have that question.");
      return;
    }
    setError(null);
    setCustom((prev) => [{ key, label }, ...prev]);
    setNewLabel("");
  }

  function removeCustom(key: string) {
    setCustom((prev) => prev.filter((c) => c.key !== key));
    setValues((prev) => ({ ...prev, [key]: "" }));
  }

  async function save() {
    setSaving(true);
    setNotice(null);
    setError(null);
    const items: Row[] = [
      ...custom.map((c) => ({ key: c.key, label: c.label, value: values[c.key] || "" })),
      ...STANDARD_ANSWERS.map((a) => ({ key: a.key, label: a.label, value: values[a.key] || "" })),
    ];
    try {
      const res = await fetch("/api/answers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong saving that.");
        return;
      }
      setNotice("Saved. Your answers are ready to reuse on every application.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function copy(key: string) {
    const v = values[key];
    if (!v) return;
    try {
      await navigator.clipboard.writeText(v);
      setCopied(key);
      window.setTimeout(() => setCopied((c) => (c === key ? null : c)), 1500);
    } catch {
      setError("Couldn't copy. Select the text and copy it by hand.");
    }
  }

  function field(key: string, label: string, placeholder?: string, removable?: boolean) {
    return (
      <div className="an-item jb-field" key={key}>
        <div className="an-head">
          <label htmlFor={`a-${key}`}>{label}</label>
          <span className="an-tools">
            <button type="button" className="an-link" disabled={!values[key]} onClick={() => copy(key)}>
              {copied === key ? "Copied" : "Copy"}
            </button>
            {removable && (
              <button type="button" className="an-link an-del" onClick={() => removeCustom(key)} aria-label={`Remove ${label}`}>
                <TrashI width={14} height={14} />
              </button>
            )}
          </span>
        </div>
        <textarea
          id={`a-${key}`}
          rows={2}
          value={values[key] || ""}
          placeholder={placeholder}
          onChange={(e) => setValues((prev) => ({ ...prev, [key]: e.target.value }))}
        />
      </div>
    );
  }

  return (
    <div>
      <div className="jb-page-head">
        <h1>Saved Answers</h1>
        <p>
          Application forms keep asking the same things. Answer them once here, then copy your answer into any
          application. MyJoby never fills or submits a form for you.
        </p>
      </div>

      {error && <div className="jb-error">{error}</div>}
      {notice && <div className="jb-notice">{notice}</div>}

      <div className="jb-panel">
        {loading ? (
          <div className="jb-muted">Loading...</div>
        ) : (
          <>
            <div className="an-add">
              <input
                type="text"
                value={newLabel}
                placeholder="Add your own question, e.g. Do you have a valid driver's licence?"
                onChange={(e) => setNewLabel(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustom();
                  }
                }}
                aria-label="New question"
              />
              <button type="button" className="jb-btn jb-btn-outline jb-btn-sm" onClick={addCustom}>
                <PlusI width={14} height={14} /> Add question
              </button>
            </div>

            <div className="an-list">
              {custom.map((c) => field(c.key, c.label, undefined, true))}
              {STANDARD_ANSWERS.map((a) => field(a.key, a.label, a.placeholder))}
            </div>

            <div className="jb-actions">
              <button className="jb-btn jb-btn-primary" onClick={save} disabled={saving}>
                {saving ? <>Saving<Dots /></> : "Save answers"}
              </button>
              <span className="jb-muted">Clear a field and save to forget that answer.</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
