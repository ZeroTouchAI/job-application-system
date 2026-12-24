import Link from "next/link";
import SiteShell, { GetStarted } from "../components/SiteShell";
import Skyline from "../components/Skyline";
import { MatchRing } from "../components/jobui";
import { CheckCircleIcon, DocIcon, LockIcon, SwipeIcon } from "../components/authicons";
import { CheckI, XI } from "../components/jbicons";

export const metadata = {
  title: "About | MyJoby",
  description: "Why MyJoby exists, what it does for you, how the match score works, where the jobs come from and why it is free.",
};

const JOBY_DOES = [
  "Searches for new jobs every night, in the places you choose",
  "Compares each job with your resume and puts the best matches first",
  "Writes a resume and cover letter for the jobs you like",
  "Keeps your answers to the questions every form asks",
  "Reminds you to apply, follow up and prepare for interviews",
];

const YOU_DO = [
  "Choose the job titles and places you want",
  "Decide which jobs are worth your time",
  "Read and change every document before it goes out",
  "Submit each application yourself",
  "Go to the interview and get the job",
];

const PROMISES = [
  {
    title: "It never applies for you",
    text: "Nothing is sent to an employer by MyJoby. You see every application, and you press submit.",
    Icon: SwipeIcon,
    tone: "violet",
  },
  {
    title: "It works from your real experience",
    text: "MyJoby writes from the resume you upload, then checks what it wrote against it. It is still AI, so give everything a read.",
    Icon: DocIcon,
    tone: "indigo",
  },
  {
    title: "It costs nothing",
    text: "No paid plan, no trial that runs out and no ads. It runs on your own free accounts.",
    Icon: CheckCircleIcon,
    tone: "green",
  },
  {
    title: "Your information is yours",
    text: "It is never sold. Delete your account and everything stored with it goes too, right away.",
    Icon: LockIcon,
    tone: "amber",
  },
];

export default function AboutPage() {
  return (
    <SiteShell>
      <main>
        <section className="lp-top lp-top-sky">
          <h1>
            Looking for work is a job in itself.
            <br />
            <em>MyJoby takes the boring half.</em>
          </h1>
          <p>
            MyJoby finds jobs that fit you, helps you write each application and keeps track of what happens next. You
            stay in charge of every one.
          </p>
          <Skyline className="lp-top-skyline" />
        </section>

        <section className="lp-section ab-why">
          <div className="ab-text">
            <h2>Why we made it</h2>
            <p>
              Most of a job search isn&apos;t the interesting part. It&apos;s opening the same sites every day, reading
              posts that were never a fit, changing the same resume again, and typing your notice period into one more
              form.
            </p>
            <p>
              Then it&apos;s remembering who you applied to, and when to write back. That is a lot to carry while you may
              already be working, or worrying about money.
            </p>
            <p>
              MyJoby does that repeated work for you. It searches while you sleep, sorts what it finds, and gets the
              paperwork ready, so your time goes to the jobs you actually want.
            </p>
          </div>
          <div className="ab-split">
            <div className="ab-list">
              <h3>What MyJoby does</h3>
              <ul>
                {JOBY_DOES.map((t) => (
                  <li key={t}>
                    <CheckI width={18} height={18} />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="ab-list ab-list-you">
              <h3>What you do</h3>
              <ul>
                {YOU_DO.map((t) => (
                  <li key={t}>
                    <CheckI width={18} height={18} />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="lp-section lp-why">
          <h2>What you can count on</h2>
          <div className="lp-why-grid">
            {PROMISES.map(({ title, text, Icon, tone }) => (
              <div className="lp-why-item" key={title}>
                <span className={`lp-why-ico lp-tone-${tone}`}>
                  <Icon width={26} height={26} />
                </span>
                <b>{title}</b>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="lp-section ab-score">
          <div className="ab-text">
            <h2>How the match score works</h2>
            <p>
              MyJoby picks out the skills and requirements in a job post and looks for each one in your resume. The score is
              the share it finds, so a job that asks for five things you can show four of scores about 80.
            </p>
            <p>
              What&apos;s missing isn&apos;t hidden. MyJoby lists it, with a link to find a course, so you can decide if the
              job is still worth a try.
            </p>
          </div>
          <div className="ab-card">
            <div className="ab-card-head">
              <div>
                <b>Office Coordinator</b>
                <span>Example job</span>
              </div>
              <MatchRing score={80} size={76} />
            </div>
            <ul>
              {["Scheduling", "Customer service", "Microsoft Excel", "Invoicing"].map((t) => (
                <li key={t}>
                  <CheckI width={17} height={17} /> {t}
                </li>
              ))}
              <li className="ab-miss">
                <XI width={17} height={17} /> QuickBooks <small>not on your resume</small>
              </li>
            </ul>
          </div>
        </section>

        <section className="lp-section ab-facts">
          <div>
            <h2>Where the jobs come from</h2>
            <p>
              Company career pages on Greenhouse, Lever and Ashby come first, so you often apply straight to the employer.
              Add a free Apify token and MyJoby also brings in jobs from Indeed and LinkedIn. It covers Canada and the United
              States, including remote work.
            </p>
          </div>
          <div>
            <h2>Why it can be free</h2>
            <p>
              The costly part of a tool like this is the AI and the job data. With MyJoby, those run on your own free Groq
              and Apify accounts, so there is no bill for us to pass on to you. The{" "}
              <Link href="/faq#keys">FAQ explains the keys</Link>.
            </p>
          </div>
          <div>
            <h2>Who is behind it</h2>
            <p>
              MyJoby is built by{" "}
              <a href="https://www.zerotouchai.com" target="_blank" rel="noreferrer">
                ZeroTouchAI
              </a>
              . It is open source: anyone can read the code, suggest a change or run their own copy from{" "}
              <a href="https://github.com/ZeroTouchAI/MyJoby" target="_blank" rel="noreferrer">
                GitHub
              </a>
              .
            </p>
          </div>
        </section>

        <section className="lp-section ab-end">
          <h2>Let MyJoby start looking tonight</h2>
          <GetStarted />
        </section>
      </main>
    </SiteShell>
  );
}
