"use client";

import Link from "next/link";
import { APIFY_SIGNUP, GROQ_SIGNUP } from "../../lib/affiliates";

/** "How MyJoby works", plus a nudge to connect keys when Groq isn't set up yet. */
export default function GuideModal({ needsKeys, onClose }: { needsKeys: boolean; onClose: () => void }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card jb-guide jb-prep" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{needsKeys ? "Connect your free keys to get started" : "How MyJoby works"}</h2>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            &times;
          </button>
        </div>
        {needsKeys && (
          <p className="jb-guide-warn">
            MyJoby is free because it runs on your own free accounts. Until you add a Groq key, MyJoby can&apos;t read
            your resume or write resumes and cover letters. It takes about 2 minutes, and the API Keys page shows
            every step.
          </p>
        )}
        <h3 className="jb-guide-h">1. Get set up (once, about 5 minutes)</h3>
        <ol className="jb-guide-steps">
          <li>
            <b>Connect your free keys</b> on <Link href="/keys" onClick={onClose}>API Keys</Link> (sidebar, above Log
            Out). A <b>Groq key</b> is needed: it reads your resume and writes your tailored resumes and cover
            letters. Get one free at{" "}
            <a href={GROQ_SIGNUP} target="_blank" rel="noreferrer">console.groq.com/keys</a>. An <b>Apify token</b> is
            optional: it adds Indeed and LinkedIn jobs, and Apify&apos;s free $5 a month covers it. Get one at{" "}
            <a href={APIFY_SIGNUP} target="_blank" rel="noreferrer">apify.com</a>. The API Keys page walks you through
            each step.
          </li>
          <li>
            <b>Fill in your Profile</b> (<Link href="/account" onClick={onClose}>Edit Profile</Link>): name, address,
            phone, email and LinkedIn. These go at the top of every resume, so they&apos;re all required. The email
            here is the one employers reply to, and it can differ from the account you log in with.
          </li>
          <li>
            <b>Upload your resume</b> (<Link href="/profile" onClick={onClose}>Add/Edit Resume</Link>) as a PDF, Word or
            text file. MyJoby only uses what&apos;s in it and never invents experience.
          </li>
          <li>
            <b>Add your job searches</b> (<Link href="/jobs" onClick={onClose}>Add/Edit Jobs</Link>): a job title,
            Canada or the United States, the cities or provinces/states you&apos;d work in, and whether to include
            remote jobs. Add as many as you like. They show in the sidebar; click one to edit it.
          </li>
        </ol>

        <h3 className="jb-guide-h">2. Every day</h3>
        <ol className="jb-guide-steps">
          <li>
            <b>MyJoby searches every night.</b> The countdown at the top shows when the next search runs. Want new jobs
            now? Click <b>Run search now</b> (once every 30 minutes).
          </li>
          <li>
            <b>Sort the new jobs.</b> On the <Link href="/dashboard" onClick={onClose}>Dashboard</Link>, swipe right
            for Interested and left to pass, or use <Link href="/list" onClick={onClose}>List view</Link> to go
            through them in a list.
          </li>
          <li>
            <b>Check the bar at the top.</b> Found, Interested, Passed, Applied, Interview and Removed are counted there (click
            any of them), with a chart of new jobs per day and how many you applied to this week.
          </li>
        </ol>

        <h3 className="jb-guide-h">3. Apply</h3>
        <ol className="jb-guide-steps">
          <li>
            On <Link href="/interested" onClick={onClose}>Interested</Link>, click <b>Generate Resume</b> or{" "}
            <b>Generate Resume + Cover Letter</b>. MyJoby writes them for that job from your resume, and you download
            them as Word files.
          </li>
          <li>
            Click <b>Open Application</b>. On a computer it opens beside MyJoby so you can work side by side. Upload
            your new resume there.
          </li>
          <li>
            Some jobs list an email address. Click <b>Email in Gmail</b> and a ready-made email opens in your Gmail.
            Attach your resume, check it and press Send.
          </li>
          <li>
            Forms keep asking the same things? Answer them once on{" "}
            <Link href="/answers" onClick={onClose}>Saved Answers</Link>, then use <b>Open Saved Answers</b> on any job
            to copy them in.
          </li>
          <li>
            Click <b>Mark as Applied</b> when you&apos;ve submitted. MyJoby never applies for you.
          </li>
          <li>
            Each job lists skills it wants that aren&apos;t on your resume. Click <b>Learn</b> on one to find a course.
          </li>
        </ol>

        <h3 className="jb-guide-h">4. After you apply</h3>
        <ol className="jb-guide-steps">
          <li>
            On <Link href="/applied" onClick={onClose}>Applied</Link>, mark <b>Got an interview</b> or{" "}
            <b>Got an offer</b>. Use <b>Interview prep</b> for likely questions and how to answer them.
          </li>
          <li>
            After 7 days with no reply, MyJoby offers a ready-to-copy <b>follow-up email</b>.
          </li>
          <li>
            The <b>bell</b> at the top right reminds you about jobs you haven&apos;t applied for, applications with no
            reply, and how interviews went. Turn on the <b>morning summary email</b> on your Profile to get them by
            email too.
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
