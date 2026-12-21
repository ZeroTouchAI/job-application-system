"use client";

import Link from "next/link";

/** "How Joby works", plus a nudge to connect keys when Groq isn't set up yet. */
export default function GuideModal({ needsKeys, onClose }: { needsKeys: boolean; onClose: () => void }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card jb-guide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{needsKeys ? "Connect your free keys to get started" : "How Joby works"}</h2>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            &times;
          </button>
        </div>
        {needsKeys && (
          <p className="jb-guide-warn">
            Joby is free because it runs on your own free accounts. Until you add a Groq key, Joby can&apos;t read
            your resume or write resumes and cover letters. It takes about 2 minutes, and the API Keys page shows
            every step.
          </p>
        )}
        <ol className="jb-guide-steps">
          <li>
            <b>Add your keys.</b> A free Groq key (needed) writes your resumes. A free Apify token (optional) adds
            Indeed and LinkedIn jobs. <Link href="/keys" onClick={onClose}>API Keys</Link>
          </li>
          <li>
            <b>Add your resume.</b> Paste your resume or LinkedIn text once. <Link href="/profile" onClick={onClose}>Add/Edit Resume</Link>
          </li>
          <li>
            <b>Set your search.</b> Pick job titles and the areas you want. <Link href="/jobs" onClick={onClose}>Add/Edit Jobs</Link>
          </li>
          <li>
            <b>Swipe every morning.</b> Joby searches overnight. On the Dashboard, swipe right for Interested,
            left to pass.
          </li>
          <li>
            <b>Apply.</b> On Interested, generate a tailored resume (and cover letter), open the application beside
            Joby, copy your Saved Answers into the form, then mark it Applied. Joby never submits for you.
          </li>
        </ol>
        <div className="jb-actions">
          {needsKeys ? (
            <>
              <Link href="/keys" className="jb-btn jb-btn-primary" onClick={onClose}>
                Add my keys
              </Link>
              <button className="jb-btn jb-btn-outline" onClick={onClose}>
                Later
              </button>
            </>
          ) : (
            <button className="jb-btn jb-btn-primary" onClick={onClose}>
              Got it
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
