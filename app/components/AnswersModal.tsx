"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { STANDARD_ANSWERS } from "../../lib/answers";
import "../answers.css";

interface Row {
  key: string;
  label: string;
  value: string;
}

/**
 * The user's saved answers, shown over a job on the Interested page so they
 * can copy an answer straight into the employer's application form.
 */
export default function AnswersModal({
  jobTitle,
  company,
  onClose,
}: {
  jobTitle: string;
  company: string;
  onClose: () => void;
}) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/answers")
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
      })
      .then((d: { answers: Row[] }) => {
        const order = new Map(STANDARD_ANSWERS.map((a, i) => [a.key, i]));
        const sorted = [...(d.answers || [])].sort(
          (a, b) => (order.get(a.key) ?? 999) - (order.get(b.key) ?? 999)
        );
        setRows(sorted);
      })
      .catch(() => setError("Couldn't load your saved answers."));
  }, []);

  async function copy(row: Row) {
    try {
      await navigator.clipboard.writeText(row.value);
      setCopied(row.key);
      window.setTimeout(() => setCopied((c) => (c === row.key ? null : c)), 1500);
    } catch {
      setError("Couldn't copy. Select the text and copy it by hand.");
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card an-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Saved answers</h2>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            &times;
          </button>
        </div>
        <p className="an-modal-sub">
          For <b>{jobTitle}</b> at <b>{company}</b>. Copy an answer into the application form.
        </p>

        {error && <div className="jb-error">{error}</div>}
        {!rows && !error && <div className="jb-muted">Loading...</div>}

        {rows && rows.length === 0 && (
          <div className="jb-empty-row">
            You haven&apos;t saved any answers yet.{" "}
            <Link href="/answers" className="jb-link">
              Add your answers
            </Link>
          </div>
        )}

        {rows && rows.length > 0 && (
          <div className="an-modal-list">
            {rows.map((r) => (
              <div className="an-modal-item" key={r.key}>
                <div className="an-modal-label">{r.label}</div>
                <div className="an-modal-value">{r.value}</div>
                <button type="button" className="jb-btn jb-btn-outline jb-btn-sm" onClick={() => copy(r)}>
                  {copied === r.key ? "Copied" : "Copy"}
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="an-modal-foot">
          <Link href="/answers" className="jb-link">
            Edit saved answers
          </Link>
        </div>
      </div>
    </div>
  );
}
