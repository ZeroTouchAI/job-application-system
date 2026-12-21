"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { refreshFrame } from "../components/AppFrame";
import { CheckI, FileI } from "../components/jbicons";
import { Dots } from "../components/materials";

interface ParsedProfile {
  fullName?: string;
  workExperience?: { employer: string; title: string; startDate?: string; endDate?: string }[];
  technicalSkills?: { name: string; items: string[] }[];
  certifications?: { name: string }[];
  resumeText?: string | null;
  updatedAt?: string;
}

export default function ProfilePage() {
  const [pastedText, setPastedText] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedProfile | null>(null);
  const [current, setCurrent] = useState<ParsedProfile | null>(null);
  const hasResume = (current?.workExperience || []).length > 0;

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => setCurrent(data.profile || null))
      .catch(() => {});
  }, []);

  async function handleSave() {
    setError(null);
    setStatus("saving");
    try {
      const res = await fetch("/api/profile/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: pastedText }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong processing that.");
        setStatus("idle");
        return;
      }
      setParsed(data.profile);
      setStatus("done");
      refreshFrame();
      window.location.reload();
    } catch {
      setError("Something went wrong. Please try again.");
      setStatus("idle");
    }
  }

  const skillCount = parsed?.technicalSkills?.reduce((n, c) => n + c.items.length, 0) || 0;

  return (
    <div>
      <div className="jb-page-head">
        <h1>{hasResume ? "Update your resume" : "Add your resume"}</h1>
        <p>
          Paste your resume text, or your LinkedIn profile text, copied by hand or from LinkedIn&apos;s own data
          export. Joby only extracts what is written there, and your roles, years of service and skills appear
          in the sidebar.
        </p>
      </div>

      <div className="jb-panel">
        {status === "done" && parsed ? (
          <>
            <div className="jb-summary">
              <span className="jb-status-check">
                <CheckI width={14} height={14} />
              </span>
              <div>
                <b>{parsed.fullName || "Resume saved"}</b>
                <div className="jb-muted">
                  {parsed.workExperience?.length || 0} roles and {skillCount} skills found
                </div>
              </div>
            </div>
            <div className="jb-actions">
              <Link href="/dashboard" className="jb-btn jb-btn-primary">
                Go to dashboard
              </Link>
              <button
                className="jb-btn jb-btn-outline"
                onClick={() => {
                  setStatus("idle");
                  setParsed(null);
                  setPastedText("");
                }}
              >
                Paste something else
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="jb-panel-title">
              <span className="jb-ico-box">
                <FileI width={18} height={18} />
              </span>
              Resume text
            </h2>
            <p className="jb-panel-sub">One resume is all you need. Pasting a new one replaces the current one.</p>

            {error && <div className="jb-error">{error}</div>}

            <div className="jb-field">
              <textarea
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Paste resume or LinkedIn profile text here..."
                aria-label="Resume text"
              />
            </div>
            <div className="jb-actions">
              <button
                className="jb-btn jb-btn-primary"
                disabled={status === "saving" || pastedText.trim().length < 40}
                onClick={handleSave}
              >
                {status === "saving" ? <>Reading your resume<Dots /></> : "Save resume"}
              </button>
              <Link href="/dashboard" className="jb-muted">
                Skip for now
              </Link>
            </div>
          </>
        )}
      </div>

      {hasResume && current && status !== "done" && (
        <div className="jb-panel jb-resume-view">
          <h2 className="jb-panel-title">
            <span className="jb-ico-box">
              <CheckI width={18} height={18} />
            </span>
            Your current resume
          </h2>
          <p className="jb-panel-sub">
            {current.fullName || "Saved resume"}
            {current.updatedAt ? ` \u00b7 last updated ${new Date(current.updatedAt).toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" })}` : ""}
          </p>
          <b>Roles</b>
          <ul>
            {(current.workExperience || []).map((r, i) => (
              <li key={i}>
                {r.title} at {r.employer}
                {r.startDate ? ` (${r.startDate} to ${r.endDate || "present"})` : ""}
              </li>
            ))}
          </ul>
          {(current.technicalSkills || []).length > 0 && (
            <>
              <b>Skills</b>
              <ul>
                {(current.technicalSkills || []).map((c) => (
                  <li key={c.name}>
                    {c.name}: {c.items.join(", ")}
                  </li>
                ))}
              </ul>
            </>
          )}
          {(current.certifications || []).length > 0 && (
            <>
              <b>Certifications</b>
              <ul>
                {(current.certifications || []).map((c) => (
                  <li key={c.name}>{c.name}</li>
                ))}
              </ul>
            </>
          )}
          {current.resumeText ? (
            <details>
              <summary>Show the text you pasted last time</summary>
              <pre>{current.resumeText}</pre>
              <button className="jb-btn jb-btn-outline jb-btn-sm" onClick={() => setPastedText(current.resumeText || "")}>
                Copy it into the box above to edit
              </button>
            </details>
          ) : (
            <p className="jb-muted">The original text wasn&apos;t kept for this resume. Joby keeps it from your next save.</p>
          )}
        </div>
      )}

      <div className="jb-trust">
        <span>Never invented. Only what you wrote</span>
        <span>You stay in control</span>
        <span>No LinkedIn scraping</span>
      </div>
    </div>
  );
}
