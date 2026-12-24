import type { ReactNode } from "react";
import Link from "next/link";
import SiteShell, { GetStarted } from "../components/SiteShell";
import { APIFY_SIGNUP, GROQ_SIGNUP } from "../../lib/affiliates";

export const metadata = {
  title: "FAQ | MyJoby",
  description: "Answers about MyJoby: what it costs, the free keys, where the jobs come from, how applying works and what happens to your information.",
};

const GROUPS: { id: string; title: string; items: { q: string; a: ReactNode }[] }[] = [
  {
    id: "start",
    title: "Getting started",
    items: [
      {
        q: "Is MyJoby really free?",
        a: "Yes. There is no paid plan and no ads. MyJoby runs on your own free Groq account, and Apify if you want it. Both have a free plan with limits that reset, and MyJoby shows how much Apify credit you have left. The code is open source too.",
      },
      {
        q: "What do I need before I start?",
        a: "An email address or a Google account, your resume as a PDF, Word or text file, and a free Groq key. MyJoby shows you how to get the key.",
      },
      {
        q: "How long does it take to set up?",
        a: "About 5 minutes, once. You add your key, fill in your contact details, upload your resume and choose the jobs you want. A guide inside MyJoby walks you through it.",
      },
      {
        q: "Does it work on my phone?",
        a: "Yes. MyJoby runs in the browser on a phone or a computer, with nothing to install. The view with the employer's form open beside MyJoby needs a computer.",
      },
    ],
  },
  {
    id: "keys",
    title: "Your free keys",
    items: [
      {
        q: "What are the keys, and why do I need them?",
        a: "A key lets MyJoby use your own account at another service. Groq is the AI that reads your resume and writes your documents, so MyJoby needs it to match and write. Apify is optional, and adds jobs from Indeed and LinkedIn.",
      },
      {
        q: "Where do I get them?",
        a: (
          <>
            Groq keys are at{" "}
            <a href={GROQ_SIGNUP} target="_blank" rel="noreferrer">
              console.groq.com/keys
            </a>{" "}
            and Apify tokens come with an account at{" "}
            <a href={APIFY_SIGNUP} target="_blank" rel="noreferrer">
              apify.com
            </a>
            . The API Keys page inside MyJoby shows each step, one at a time.
          </>
        ),
      },
      {
        q: "Are my keys safe?",
        a: "They are encrypted before they are saved, and MyJoby only ever shows you the last 4 characters. They are used for your account only, and you can remove them whenever you like.",
      },
      {
        q: "What if I reach a free limit?",
        a: "Free plans have limits that reset. If Groq's limit is reached, wait a little and try again. If your Apify credit runs out, jobs from company career pages keep coming, and Indeed and LinkedIn come back when the credit resets.",
      },
    ],
  },
  {
    id: "jobs",
    title: "Finding jobs",
    items: [
      {
        q: "Where do the jobs come from?",
        a: "From company career pages on Greenhouse, Lever and Ashby, and from Indeed and LinkedIn if you add an Apify token. You can also name specific companies to watch, or add a job feed.",
      },
      {
        q: "Which countries does it cover?",
        a: "Canada and the United States. You choose the country and the cities, provinces or states for each search, and you can include remote jobs.",
      },
      {
        q: "How many searches can I have?",
        a: "Up to 20. Each one has its own job title, country, places and remote setting, and you can edit or delete it at any time.",
      },
      {
        q: "How often does it look for jobs?",
        a: "Every night. You can also click Run search now, up to once every 30 minutes.",
      },
      {
        q: "What does the match score mean?",
        a: (
          <>
            It shows how much of what the job asks for is already in your resume. A higher number means a closer fit.
            There is an example on the <Link href="/about">About page</Link>.
          </>
        ),
      },
      {
        q: "I passed on a job by mistake. Can I get it back?",
        a: "Yes. Undo your last swipe straight away, or open Passed and move the job back to Interested.",
      },
    ],
  },
  {
    id: "applying",
    title: "Applying",
    items: [
      {
        q: "Does MyJoby apply for me?",
        a: "No. MyJoby prepares your resume and cover letter and opens the employer's own application. You check everything and submit it yourself.",
      },
      {
        q: "Will MyJoby make things up on my resume?",
        a: "MyJoby is told to use only what is in the resume you upload, and it checks what it wrote against it. It is still AI, so read every document before you send it.",
      },
      {
        q: "What kind of file do I get?",
        a: "A Word file for the resume and one for the cover letter, so you can change anything before you send them.",
      },
      {
        q: "What are Saved Answers?",
        a: "Application forms keep asking the same things, such as expected salary, notice period or work authorization. Answer them once in MyJoby, add your own questions, then copy each answer into any form.",
      },
      {
        q: "What happens after I apply?",
        a: "Mark the job as applied. After 7 days with no reply, MyJoby gives you a follow-up email to copy. If you get an interview, it prepares likely questions and how to answer them from your own experience.",
      },
      {
        q: "Can I get a list of the jobs I found?",
        a: "Yes. Choose Download job list, pick the dates, and you get a file that opens in Excel. It can help if you need to show a record of your job search.",
      },
    ],
  },
  {
    id: "account",
    title: "Your account and information",
    items: [
      {
        q: "What happens to my information?",
        a: (
          <>
            It is used to run your job search and is never sold. The <Link href="/privacy">Privacy page</Link> lists what is
            stored and who handles it, and the rules are on the <Link href="/terms">Terms page</Link>.
          </>
        ),
      },
      {
        q: "Can I sign in with Google?",
        a: "Yes. You can also add a password on your Profile page, so both ways work.",
      },
      {
        q: "How do I delete my account?",
        a: "Open your Profile page and choose Delete my account at the bottom. Your account and everything stored with it is removed right away, and it can't be undone.",
      },
      {
        q: "Something isn't working. Who do I tell?",
        a: (
          <>
            The <Link href="/contact">Contact page</Link> shows how to report a problem or ask for a change.
          </>
        ),
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <SiteShell>
      <main>
        <section className="lp-top">
          <h1>Questions and answers</h1>
          <p>What MyJoby costs, how it finds jobs, and what it does with your information.</p>
          <nav className="lp-jump" aria-label="Topics">
            {GROUPS.map((g) => (
              <Link key={g.id} href={`#${g.id}`}>
                {g.title}
              </Link>
            ))}
          </nav>
        </section>
        <div className="lp-faq">
          {GROUPS.map((g) => (
            <section key={g.id} id={g.id} className="lp-faq-group">
              <h2>{g.title}</h2>
              <div className="lp-faq-list">
                {g.items.map((f) => (
                  <details key={f.q}>
                    <summary>{f.q}</summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
          <GetStarted />
        </div>
      </main>
    </SiteShell>
  );
}
