"use client";

import { useState } from "react";
import { DownloadIcon } from "../icons";

export interface MaterialsTarget {
  id: string;
  title: string;
  company: string;
  applyUrl: string | null;
}

interface Ready extends MaterialsTarget {
  resumeBase64: string;
  resumeFileName: string;
  coverLetterBase64?: string;
  coverLetterFileName?: string;
}

/** Reads an API reply even when the server sent an HTML error page instead of JSON. */
async function readJson(res: Response): Promise<{ error?: string; docxBase64?: string; fileName?: string }> {
  try {
    return await res.json();
  } catch {
    return { error: res.status === 504 ? "That took too long. Try again." : undefined };
  }
}

function downloadBase64Docx(base64: string, fileName: string) {
  const byteChars = atob(base64);
  const bytes = new Uint8Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) bytes[i] = byteChars.charCodeAt(i);
  const blob = new Blob([bytes], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** Three bouncing dots: shows work is happening. */
export function Dots() {
  return (
    <span className="jb-dots" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

/**
 * Opens the employer's application in a window on the right half of the
 * screen, so it sits side by side with MyJoby. Falls back to a normal new tab
 * on phones or if pop-ups are blocked.
 */
export function openApplication(url: string, e?: { preventDefault(): void }) {
  if (typeof window === "undefined" || window.innerWidth < 900) return;
  const w = Math.round(window.screen.availWidth / 2);
  const h = window.screen.availHeight;
  const win = window.open(url, "joby-application", `popup=yes,width=${w},height=${h},left=${w},top=0`);
  if (win) {
    e?.preventDefault();
    win.focus();
  }
}

/**
 * Generates the tailored resume (and, if asked, the cover letter) for one
 * application and returns a ready-made download modal. Shared by the
 * Interested page and the Generate Now card on the dashboard.
 */
export function useMaterials(onDone?: (id: string) => void) {
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [withCover, setWithCover] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState<Ready | null>(null);

  async function generate(target: MaterialsTarget, coverLetter = true) {
    setGeneratingId(target.id);
    setWithCover(coverLetter);
    setError(null);
    try {
      const resumeRes = await fetch("/api/generate/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId: target.id }),
      });
      const resumeData = await readJson(resumeRes);
      if (!resumeRes.ok) {
        setError(resumeData.error || "Couldn't generate the resume. Try again.");
        return;
      }
      const done: Ready = {
        ...target,
        resumeBase64: resumeData.docxBase64 as string,
        resumeFileName: resumeData.fileName as string,
      };
      if (coverLetter) {
        const coverRes = await fetch("/api/generate/cover-letter", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ applicationId: target.id }),
        });
        const coverData = await readJson(coverRes);
        if (!coverRes.ok) {
          // Keep the resume: show it for download and say what went wrong with the letter.
          setReady(done);
          setError(coverData.error || "Couldn't generate the cover letter. Try again.");
          onDone?.(target.id);
          return;
        }
        done.coverLetterBase64 = coverData.docxBase64;
        done.coverLetterFileName = coverData.fileName;
      }
      setReady(done);
      onDone?.(target.id);
    } catch {
      setError("Something went wrong generating your materials. Try again.");
    } finally {
      setGeneratingId(null);
    }
  }

  const working = generatingId ? (
    <div className="jb-working" role="status" aria-live="polite">
      Writing your {withCover ? "resume and cover letter" : "resume"}
      <Dots />
      <small>This can take up to a minute.</small>
    </div>
  ) : null;

  const modal = ready ? (
    <div className="modal-overlay" onClick={() => setReady(null)}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{ready.coverLetterBase64 ? "Your resume and cover letter are ready" : "Your resume is ready"}</h2>
          <button className="modal-close-btn" onClick={() => setReady(null)} aria-label="Close">
            &times;
          </button>
        </div>
        <p style={{ fontSize: 13.5, color: "var(--color-text-muted)", marginBottom: 18 }}>
          Download {ready.coverLetterBase64 ? "both files" : "your resume"}, then apply for <strong>{ready.title}</strong> at{" "}
          <strong>{ready.company}</strong> and upload them there.
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 18 }}>
          <button
            className="jb-btn jb-btn-outline"
            style={{ justifyContent: "flex-start" }}
            onClick={() => downloadBase64Docx(ready.resumeBase64, ready.resumeFileName)}
          >
            <DownloadIcon width={15} height={15} />
            Download resume ({ready.resumeFileName})
          </button>
          {ready.coverLetterBase64 && ready.coverLetterFileName && (
            <button
              className="jb-btn jb-btn-outline"
              style={{ justifyContent: "flex-start" }}
              onClick={() => downloadBase64Docx(ready.coverLetterBase64!, ready.coverLetterFileName!)}
            >
              <DownloadIcon width={15} height={15} />
              Download cover letter ({ready.coverLetterFileName})
            </button>
          )}
        </div>
        {ready.applyUrl ? (
          <a
            href={ready.applyUrl}
            target="_blank"
            rel="noreferrer"
            className="jb-btn jb-btn-primary"
            style={{ width: "100%" }}
            onClick={(e) => {
              openApplication(ready.applyUrl!, e);
              setReady(null);
            }}
          >
            Go to application page &rarr;
          </a>
        ) : (
          <div style={{ fontSize: 12.5, color: "var(--color-text-muted)" }}>
            No application link on file. Apply directly with the employer.
          </div>
        )}
      </div>
    </div>
  ) : (
    working
  );

  return { generate, generatingId, withCover, error, clearError: () => setError(null), modal };
}
