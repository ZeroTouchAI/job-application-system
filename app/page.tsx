import type { ReactNode } from "react";
import Link from "next/link";
import Skyline from "./components/Skyline";
import { JobLogo, LocationLine, MatchRing } from "./components/jobui";
import {
  ArrowIcon,
  BoltIcon,
  CheckCircleIcon,
  DocIcon,
  RocketIcon,
  SwipeIcon,
  TargetIcon,
} from "./components/authicons";
import MoreFromMakers from "./components/MoreFromMakers";
import { BellI, BriefcaseI, BulbI, ListI } from "./components/jbicons";

const WHY = [
  {
    title: "Swipe or list",
    text: "Swipe right for interested and left to pass, or go through the same jobs in a list.",
    Icon: SwipeIcon,
    tone: "violet",
  },
  {
    title: "A match score on every job",
    text: "Joby compares each job with your resume and puts the best matches first.",
    Icon: TargetIcon,
    tone: "indigo",
  },
  {
    title: "A resume for each job",
    text: "A tailored resume and cover letter in Word format, written only from your real experience.",
    Icon: DocIcon,
    tone: "green",
  },
  {
    title: "Saved answers",
    text: "Answer the questions every form asks once, then copy them into any application.",
    Icon: CheckCircleIcon,
    tone: "amber",
  },
  {
    title: "Interview prep",
    text: "Likely questions for that job, what each one is testing, and how to answer from your own experience.",
    Icon: BulbI,
    tone: "violet",
  },
  {
    title: "Reminders",
    text: "A bell for jobs you saved but didn't apply for, and a ready-to-copy follow-up email after 7 days.",
    Icon: BellI,
    tone: "indigo",
  },
  {
    title: "Skills to learn",
    text: "See which skills a job wants that aren't on your resume, with a link to find a course.",
    Icon: RocketIcon,
    tone: "green",
  },
  {
    title: "Track and download",
    text: "Applied, interviews and offers in one place, plus a list of every job found that opens in Excel.",
    Icon: ListI,
    tone: "amber",
  },
];

const STEPS = [
  {
    title: "Connect your free keys",
    text: "Joby runs on your own free accounts. A Groq key is needed for the writing. An Apify token is optional and adds Indeed and LinkedIn jobs. It takes a few minutes, and Joby shows you each step.",
  },
  {
    title: "Add your profile and resume",
    text: "Fill in your contact details, then upload your resume as a PDF, Word or text file.",
  },
  {
    title: "Choose your job searches",
    text: "Pick a job title, Canada or the United States, the places you would work in, and whether you want remote jobs. You can save up to 20 searches.",
  },
  {
    title: "Sort your new jobs",
    text: "Joby searches every night, or when you click Run search now. Swipe right for interested and left to pass.",
  },
  {
    title: "Apply yourself",
    text: "Create a resume and cover letter for the job, open the employer's application beside Joby, and submit it when you're happy with it.",
  },
  {
    title: "Follow up",
    text: "Mark what you applied for. Joby reminds you to follow up and helps you get ready for the interview.",
  },
];

const FAQ: { q: string; a: ReactNode }[] = [
  {
    q: "Is Joby really free?",
    a: "Yes. There is no paid plan and no ads. Joby runs on your own free Groq account, and Apify if you want it. Both have a free plan with limits that reset, and Joby shows how much Apify credit you have left. The code is open source too.",
  },
  {
    q: "What are the keys, and why do I need them?",
    a: "A key lets Joby use your own account at another service. Groq is the AI that reads your resume and writes your documents, so Joby needs it to match and write. Apify is optional. The API Keys page shows how to get each one, and your keys are encrypted before they are saved.",
  },
  {
    q: "Does Joby apply for me?",
    a: "No. Joby prepares your resume and cover letter and opens the employer's own application. You check everything and submit it yourself.",
  },
  {
    q: "Where do the jobs come from?",
    a: "From company career pages on Greenhouse, Lever and Ashby, and from Indeed and LinkedIn if you add an Apify token. You can also add specific companies to watch.",
  },
  {
    q: "Which countries does it cover?",
    a: "Canada and the United States. You choose the country and the cities, provinces or states for each search, and you can include remote jobs.",
  },
  {
    q: "How often does it look for jobs?",
    a: "Every night. You can also click Run search now, up to once every 30 minutes.",
  },
  {
    q: "Will Joby make things up on my resume?",
    a: "Joby is told to use only what is in the resume you upload, and it checks what it wrote against it. It is still AI, so read every document before you send it.",
  },
  {
    q: "What happens to my information?",
    a: (
      <>
        It is used to run your job search and is never sold. You can delete your account and everything in it from your
        Profile page. Read the <Link href="/privacy">Privacy</Link> and <Link href="/terms">Terms</Link> pages for the
        details, or <Link href="/contact">contact us</Link>.
      </>
    ),
  },
];

export default function LandingPage() {
  return (
    <div className="lp">
      {/* ---------- Header ---------- */}
      <header className="lp-nav">
        <Link href="/" className="lp-logo" aria-label="Joby home">
          <img src="/joby-leaf.svg" alt="" width={44} height={44} />
          <span>Joby</span>
        </Link>
        <nav className="lp-links" aria-label="Sections">
          <a href="#how">How It Works</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="lp-nav-right">
          <Link href="/login" className="lp-login">
            Log in
          </Link>
          <Link href="/register" className="lp-btn lp-btn-sm">
            Get Started
          </Link>
        </div>
      </header>

      {/* ---------- Hero ---------- */}
      <section className="lp-hero">
        <div className="lp-hero-copy">
          <h1>
            Find Your
            <br />
            Next Opportunity
          </h1>
          <p className="lp-tag">
            Swipe. Discover. <em>Apply.</em>
          </p>
          <p className="lp-lede">Joby finds jobs in Canada and the United States that match your resume, then helps you write the application. Free and open source.</p>
          <Link href="/register" className="lp-btn lp-btn-lg">
            Get Started Free <ArrowIcon />
          </Link>

          <ul className="lp-mini">
            <li>
              <span className="lp-mini-ico lp-tone-violet">
                <BoltIcon />
              </span>
              Swipe Jobs
              <br />
              Like a Pro
            </li>
            <li>
              <span className="lp-mini-ico lp-tone-indigo">
                <TargetIcon />
              </span>
              Get Matches
              <br />
              That Fit
            </li>
            <li>
              <span className="lp-mini-ico lp-tone-green">
                <CheckCircleIcon />
              </span>
              A Resume for
              <br />
              Every Job
            </li>
          </ul>
        </div>

        <div className="lp-hero-visual" aria-hidden="true">
          <Skyline className="lp-hero-sky" />
          <div className="lp-stamp lp-stamp-pass">PASS</div>
          <div className="lp-stamp lp-stamp-like">INTERESTED</div>
          <div className="lp-card">
            <div className="lp-card-head">
              <JobLogo company="Maple Financial" size={58} />
              <div className="lp-card-title">
                <b>Software Engineer</b>
                <span>Maple Financial</span>
              </div>
              <MatchRing score={92} size={70} />
            </div>
            <div className="lp-card-line">
              <LocationLine location="Toronto, ON" mode="hybrid" />
            </div>
            <div className="lp-card-line lp-card-pay">
              <BriefcaseI width={16} height={16} />
              <b>$80K &ndash; $120K CAD</b>
              <span>&bull; Posted 2 days ago</span>
            </div>
            <div className="lp-card-match">
              <BulbI width={16} height={16} />
              <span>Matches your skills: React, TypeScript, cloud computing</span>
            </div>
            <div className="lp-card-note">Example job card</div>
          </div>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section id="how" className="lp-section lp-how">
        <h2>How It Works</h2>
        <ol className="lp-steps">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <span className="lp-step-n">{i + 1}</span>
              <b>{s.title}</b>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- Why Joby ---------- */}
      <section id="features" className="lp-section lp-why">
        <h2>Why Joby?</h2>
        <div className="lp-why-grid">
          {WHY.map(({ title, text, Icon, tone }) => (
            <div className="lp-why-item" key={title}>
              <span className={`lp-why-ico lp-tone-${tone}`}>
                <Icon width={26} height={26} />
              </span>
              <b>{title}</b>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <div className="lp-docs">
          <DocIcon width={22} height={22} />
          Every job shows its location and when it was posted, plus pay and work mode when the employer lists them.
        </div>
      </section>

      {/* ---------- About ---------- */}
      <section id="about" className="lp-section lp-about">
        <h2>About</h2>
        <p>
          Looking for work is a job in itself. Joby, built by ZeroTouchAI, takes over the repetitive part: it searches
          every night in the places you pick, scores each job against your resume, and prepares a resume and cover
          letter for the ones you like. You always review and send every application yourself.
        </p>
        <p>
          Joby is free and open source. Anyone can read the code, suggest a change or run their own copy from{" "}
          <a href="https://github.com/ZeroTouchAI/job-application-system" target="_blank" rel="noreferrer">
            GitHub
          </a>
          .
        </p>
      </section>

      {/* ---------- FAQ ---------- */}
      <section id="faq" className="lp-section lp-faq">
        <h2>FAQ</h2>
        <div className="lp-faq-list">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
        <div className="lp-final">
          <Link href="/register" className="lp-btn lp-btn-lg">
            Get Started Free <ArrowIcon />
          </Link>
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="lp-foot">
        <span className="lp-foot-brand">
          <img src="/joby-leaf.svg" alt="" width={30} height={30} />
          Joby
        </span>
        <MoreFromMakers>
          <span>
            Powered by{" "}
            <a href="https://zerotouchai.com" target="_blank" rel="noreferrer">
              ZeroTouchAI.com
            </a>
          </span>
        </MoreFromMakers>
      </footer>
    </div>
  );
}
