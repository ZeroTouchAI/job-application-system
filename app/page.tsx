import Link from "next/link";
import Skyline from "./components/Skyline";
import { JobLogo, LocationLine, MatchRing } from "./components/jobui";
import {
  ArrowIcon,
  BoltIcon,
  CheckCircleIcon,
  DocIcon,
  LockIcon,
  RocketIcon,
  SwipeIcon,
  TargetIcon,
} from "./components/authicons";
import SiteShell, { GetStarted } from "./components/SiteShell";
import { BellI, BriefcaseI, BulbI, FileI, ListI, MoonI, PinI, SearchI, SparkleI, UndoI } from "./components/jbicons";

const WHY = [
  {
    title: "Swipe or list",
    text: "Swipe right for interested and left to pass, or go through the same jobs in a list.",
    Icon: SwipeIcon,
    tone: "violet",
  },
  {
    title: "A match score on every job",
    text: "MyJoby compares each job with your resume and puts the best matches first.",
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
  {
    title: "Your places, your searches",
    text: "Canada or the United States, the cities, provinces or states you pick, and remote if you want it. Save up to 20 searches.",
    Icon: PinI,
    tone: "violet",
  },
  {
    title: "Every night, or right now",
    text: "MyJoby looks for new jobs every night. Can't wait? Run a search yourself, up to once every 30 minutes.",
    Icon: SearchI,
    tone: "indigo",
  },
  {
    title: "Companies you want",
    text: "Name companies that hire through Greenhouse or Lever, or add a job feed, and MyJoby checks them too.",
    Icon: BriefcaseI,
    tone: "green",
  },
  {
    title: "Apply side by side",
    text: "On a computer, the employer's form opens beside MyJoby, so your resume and answers are right there.",
    Icon: FileI,
    tone: "amber",
  },
  {
    title: "Your progress at a glance",
    text: "New jobs per day, how many you applied to this week, and your weekly streak.",
    Icon: SparkleI,
    tone: "violet",
  },
  {
    title: "Change your mind",
    text: "Undo your last swipe, or move a job you passed on back to Interested.",
    Icon: UndoI,
    tone: "indigo",
  },
  {
    title: "Your information stays yours",
    text: "Your keys are encrypted, there are no ads, and you can delete your account and everything in it any time.",
    Icon: LockIcon,
    tone: "green",
  },
  {
    title: "Day or night, phone or computer",
    text: "Light and dark looks, and it all works in the browser. Nothing to install.",
    Icon: MoonI,
    tone: "amber",
  },
];

const STEPS = [
  {
    title: "Connect your free keys",
    text: "MyJoby runs on your own free accounts. A Groq key is needed for the writing. An Apify token is optional and adds Indeed and LinkedIn jobs. It takes a few minutes, and MyJoby shows you each step.",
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
    text: "MyJoby searches every night, or when you click Run search now. Swipe right for interested and left to pass.",
  },
  {
    title: "Apply yourself",
    text: "Create a resume and cover letter for the job, open the employer's application beside MyJoby, and submit it when you're happy with it.",
  },
  {
    title: "Follow up",
    text: "Mark what you applied for. MyJoby reminds you to follow up and helps you get ready for the interview.",
  },
];

export default function LandingPage() {
  return (
    <SiteShell>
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
          <p className="lp-lede">MyJoby finds jobs in Canada and the United States that match your resume, then helps you write the application. Free and open source.</p>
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

      {/* ---------- Why MyJoby ---------- */}
      <section id="features" className="lp-section lp-why">
        <h2>Why MyJoby?</h2>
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
        <GetStarted />
      </section>
    </SiteShell>
  );
}
