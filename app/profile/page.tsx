"use client";

import { useEffect, useRef, useState } from "react";
import { refreshFrame } from "../components/AppFrame";
import { CheckI, FileI } from "../components/jbicons";
import { Dots } from "../components/materials";

interface ResumeData {
  fullName?: string;
  workExperience?: { employer: string; title: string; startDate?: string; endDate?: string }[];
  technicalSkills?: { name: string; items: string[] }[];
  certifications?: { name: string }[];
  resumeText?: string | null;
  updatedAt?: string;
}

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" });

/** Add/Edit Resume: your current resume, and a button to upload a new one. */
export default function ResumePage() {
  const [current, setCurrent] = useState<ResumeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const hasResume = (current?.workExperience || []).length > 0;

  function load() {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => setCurrent(d.profile || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function upload(file: File) {
    setError(null);
    setNotice(null);
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/profile/parse", { method: "POST", body: form });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || "Something went wrong reading that resume.");
      setNotice(`Resume saved: ${d.profile?.workExperience?.length || 0} roles found.`);
      load();
      refreshFrame();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      <div className="jb-page-head">
        <h1>Your resume</h1>
        <p>
          Upload your resume as a PDF or Word file. MyJoby only uses what is written in it, and writes each tailored
          resume from it. Your name, phone, email and address come from your Profile.
        </p>
      </div>

      {error && <div className="jb-error">{error}</div>}
      {notice && <div className="jb-notice">{notice}</div>}

      {loading ? (
        <div className="jb-empty-row">Loading…</div>
      ) : hasResume && current ? (
        <div className="jb-panel jb-resume-view">
          <h2 className="jb-panel-title">
            <span className="jb-ico-box">
              <CheckI width={18} height={18} />
            </span>
            Your current resume
          </h2>
          <p className="jb-panel-sub">
            {current.fullName || "Saved resume"}
            {current.updatedAt ? ` \u00b7 last updated ${fmt(current.updatedAt)}` : ""}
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
              <summary>Show the full text of your current resume</summary>
              <pre>{current.resumeText}</pre>
            </details>
          ) : (
            <p className="jb-muted">The full text wasn&apos;t kept for this resume. MyJoby keeps it from your next upload.</p>
          )}
        </div>
      ) : (
        <div className="jb-empty-row">No resume yet. Upload one below to get started.</div>
      )}

      <div className="jb-panel" style={{ marginTop: 18 }}>
        <h2 className="jb-panel-title">
          <span className="jb-ico-box">
            <FileI width={18} height={18} />
          </span>
          {hasResume ? "Upload a new resume" : "Upload your resume"}
        </h2>
        <p className="jb-panel-sub">
          PDF, Word (.docx) or text file, up to 5 MB. {hasResume ? "A new upload replaces your current resume." : ""}
        </p>
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
          hidden
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
        />
        <button className="jb-btn jb-btn-primary" disabled={uploading} onClick={() => fileRef.current?.click()}>
          {uploading ? (
            <>
              Reading your resume
              <Dots />
            </>
          ) : hasResume ? (
            "Upload new resume"
          ) : (
            "Upload resume"
          )}
        </button>
      </div>

      <div className="jb-trust">
        <span>Never invented. Only what you wrote</span>
        <span>You stay in control</span>
        <span>No LinkedIn scraping</span>
      </div>
    </div>
  );
}
