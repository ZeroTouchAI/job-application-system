"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { refreshFrame } from "../components/AppFrame";
import { JobLogo, LocationLine } from "../components/jobui";
import { BriefcaseI } from "../components/jbicons";
import { Dots } from "../components/materials";
import { usePaged } from "../components/Pager";

interface Item {
  id: string;
  status: string;
  matchScore: number;
  title: string;
  company: string;
  location: string | null;
  remote: boolean;
  sourceLabel: string;
  applyUrl: string | null;
  appliedAt: string | null;
  salaryText: string | null;
  logoUrl: string | null;
  workMode: string | null;
}

interface Prep {
  questions: { question: string; why: string; answer_tips: string }[];
  ask_them: string[];
}

const daysSince = (iso: string) => Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);

function followUpEmail(item: Item) {
  return `Subject: Following up on my application for ${item.title}

Hello,

I applied for the ${item.title} position at ${item.company} on ${new Date(item.appliedAt!).toLocaleDateString("en-CA", { month: "long", day: "numeric" })} and wanted to follow up. I'm still very interested in the role and would welcome the chance to talk about how I can help the team.

Thank you for your time, and I look forward to hearing from you.

Best regards,`;
}

const STATUS_LABELS: Record<string, string> = {
  applied: "Applied",
  interview: "Interview",
  offer: "Offer",
  no_reply: "No reply",
};

function shortDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" });
}

function AppliedPageInner() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [prepFor, setPrepFor] = useState<Item | null>(null);
  const [prep, setPrep] = useState<Prep | null>(null);
  const [prepError, setPrepError] = useState<string | null>(null);

  async function copyText(text: string, id: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      /* clipboard blocked */
    }
  }

  function closePrep() {
    setPrepFor(null);
    setPrep(null);
    setPrepError(null);
  }

  async function interviewPrep(item: Item) {
    setPrepFor(item);
    setPrep(null);
    setPrepError(null);
    try {
      const res = await fetch("/api/generate/interview-prep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId: item.id }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || "Couldn't prepare questions. Try again.");
      setPrep(d);
    } catch (e) {
      setPrepError((e as Error).message);
    }
  }

  // ?status=interview (from the stats bar) shows only that stage.
  const params = useSearchParams();
  const [only, setOnly] = useState<string | null>(null);
  useEffect(() => setOnly(params.get("status")), [params]);
  // "All" is your active applications; No reply ones live in their own tab.
  const shown = only
    ? items.filter((i) => i.status === only || (only === "interview" && i.status === "offer"))
    : items.filter((i) => i.status !== "no_reply");
  const { pageItems, pager } = usePaged(shown, 3);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/queue?view=applied");
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      setItems((await res.json()).items || []);
    } catch {
      setError("Couldn't load your applied jobs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(id: string, status: string) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/jobs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(String(res.status));
      await load();
      refreshFrame();
    } catch {
      setError("Couldn't update that job. Try again.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="jb-page-head">
        <h1>Applied Jobs</h1>
        <p>Jobs you&apos;ve applied for. Track where each one stands: applied, interview, or offer.</p>
      </div>

      <div className="jb-seg" style={{ marginBottom: 14 }}>
        {[
          [null, "All"],
          ["applied", "Waiting to hear"],
          ["interview", "Interviews"],
          ["offer", "Offers"],
          ["no_reply", "No reply"],
        ].map(([v, label]) => (
          <button
            key={label}
            className={only === v ? "on" : ""}
            onClick={() => {
              setOnly(v);
              window.history.replaceState(null, "", v ? `/applied?status=${v}` : "/applied");
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <div className="jb-error">{error}</div>}
      {loading && <div className="jb-empty-row">Loading…</div>}

      {!loading && items.length === 0 && (
        <div className="jb-empty-row">
          Nothing applied yet. Mark a job as applied from{" "}
          <Link href="/interested" className="jb-link">
            Interested
          </Link>{" "}
          and it shows up here.
        </div>
      )}

      {!loading && items.length > 0 && shown.length === 0 && <div className="jb-empty-row">Nothing here yet.</div>}
      {pageItems.map((item) => (
        <article className="jb-job jb-job-applied" key={item.id}>
          <div className="jb-job-top">
            <JobLogo company={item.company} logoUrl={item.logoUrl} size={50} />
            <div className="jb-job-main">
              <div className="jb-row-title">{item.title}</div>
              <div className="jb-row-sub">{item.company}</div>
              <div className="jb-job-meta">
                <LocationLine location={item.location} mode={item.workMode ?? (item.remote ? "remote" : null)} />
                <span className="jb-job-pay">
                  <BriefcaseI width={14} height={14} />
                  {item.salaryText || "Pay not listed"}
                </span>
              </div>
            </div>
            <span className={`jb-applied-pill jb-applied-${item.status}`}>
              {STATUS_LABELS[item.status] || item.status}
              {item.appliedAt ? ` \u2022 ${shortDate(item.appliedAt)}` : ""}
            </span>
          </div>
          {item.status === "applied" && item.appliedAt && daysSince(item.appliedAt) >= 7 && (
            <div className="jb-nudge">
              <b>Applied {daysSince(item.appliedAt)} days ago.</b> No reply yet? A short, polite follow-up email helps.
              <button className="jb-btn jb-btn-outline jb-btn-sm" onClick={() => copyText(followUpEmail(item), item.id)}>
                {copied === item.id ? "Copied" : "Copy follow-up email"}
              </button>
            </div>
          )}
          <div className="jb-job-actions">
            {(item.status === "interview" || item.status === "applied") && (
              <button className="jb-btn jb-btn-amber jb-btn-sm" disabled={prepFor?.id === item.id && !prep} onClick={() => interviewPrep(item)}>
                {prepFor?.id === item.id && !prep && !prepError ? <>Preparing<Dots /></> : "Interview prep"}
              </button>
            )}
            {item.status === "applied" && (
              <button
                className="jb-btn jb-btn-primary jb-btn-sm"
                disabled={busyId === item.id}
                onClick={() => setStatus(item.id, "interview")}
              >
                Got an interview
              </button>
            )}
            {(item.status === "applied" || item.status === "interview") && (
              <button
                className="jb-btn jb-btn-outline jb-btn-danger jb-btn-sm"
                disabled={busyId === item.id}
                onClick={() => setStatus(item.id, "no_reply")}
                title="Moves it to No reply, out of your active list"
              >
                {item.status === "interview" ? "Didn't get it" : "No reply"}
              </button>
            )}
            {(item.status === "applied" || item.status === "interview") && (
              <button
                className="jb-btn jb-btn-green jb-btn-sm"
                disabled={busyId === item.id}
                onClick={() => setStatus(item.id, "offer")}
              >
                Got an offer
              </button>
            )}
            {item.status === "no_reply" && (
              <button
                className="jb-btn jb-btn-outline jb-btn-sm"
                disabled={busyId === item.id}
                onClick={() => setStatus(item.id, "interview")}
                title="They got back to you after all"
              >
                They replied: got an interview
              </button>
            )}
            {item.applyUrl && (
              <a className="jb-btn jb-btn-outline jb-btn-sm" href={item.applyUrl} target="_blank" rel="noreferrer">
                View posting
              </a>
            )}
          </div>
        </article>
      ))}
      {pager}
      {prepFor && (prep || prepError) && (
        <div className="modal-overlay" onClick={closePrep}>
          <div className="modal-card jb-prep" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                Interview prep: {prepFor.title} at {prepFor.company}
              </h2>
              <button className="modal-close-btn" onClick={closePrep} aria-label="Close">
                &times;
              </button>
            </div>
            {prepError && <div className="jb-error">{prepError}</div>}
            {prep && (
              <>
                <ol>
                  {prep.questions.map((q, i) => (
                    <li key={i}>
                      <b>{q.question}</b>
                      <div className="jb-muted">{q.why}</div>
                      <div>{q.answer_tips}</div>
                    </li>
                  ))}
                </ol>
                {prep.ask_them?.length > 0 && (
                  <>
                    <h3>Questions you can ask them</h3>
                    <ul>
                      {prep.ask_them.map((q, i) => (
                        <li key={i}>{q}</li>
                      ))}
                    </ul>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AppliedPage() {
  return (
    <Suspense>
      <AppliedPageInner />
    </Suspense>
  );
}
