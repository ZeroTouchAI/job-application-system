import LegalShell from "../components/LegalShell";

export const metadata = { title: "Privacy | Joby" };

export default function PrivacyPage() {
  return (
    <LegalShell title="Privacy" updated="November 13, 2026">
      <p>
        This page explains in plain language what Joby stores about you and why. It is a working summary written by the
        people who build Joby, not legal advice.
      </p>

      <h2>What Joby stores</h2>
      <ul>
        <li>Your email address and a hashed (not readable) password.</li>
        <li>Details you enter: name, address, city, phone number and LinkedIn ID.</li>
        <li>The resume or profile text you paste, and the roles, skills and certifications Joby reads from it.</li>
        <li>Your saved searches: job titles, areas and whether remote jobs are included.</li>
        <li>Answers to common application questions that you choose to save, such as expected salary or work authorization. You can clear any answer at any time.</li>
        <li>Jobs Joby finds for you, and what you do with them: interested, passed, applied, interview or offer.</li>
        <li>The resumes and cover letters you generate are made for you to download. Joby keeps the records of what was generated for each job.</li>
      </ul>

      <h2>How it is used</h2>
      <p>
        To find jobs in the areas you choose, score them against your resume, prepare tailored documents, and show your
        dashboard. Nothing is submitted to an employer for you: you review and apply yourself.
      </p>

      <h2>Who else handles it</h2>
      <ul>
        <li>Hosting and database providers that run the site.</li>
        <li>
          An AI service (Groq) receives your resume text and the job text when Joby reads your resume or writes a tailored
          resume or cover letter.
        </li>
        <li>
          Job listings come from company career pages (Greenhouse, Lever, Ashby) and job boards. Your personal details are
          not sent to those sources; only the search terms and places you chose are used to look for jobs.
        </li>
      </ul>

      <h2>What Joby does not do</h2>
      <ul>
        <li>It does not sell your data and it does not show ads.</li>
        <li>It does not apply to jobs for you or contact employers on your behalf.</li>
      </ul>

      <h2>Cookies and your device</h2>
      <p>
        Joby uses a sign-in cookie to keep you logged in. Your light or dark mode choice is saved in your browser only.
      </p>

      <h2>Your choices</h2>
      <p>
        You can change your profile, resume and searches at any time. There is no self-serve delete button for your whole
        account yet. To have your account and data deleted, get in touch through the{" "}
        <a href="/contact">Contact page</a>.
      </p>
    </LegalShell>
  );
}
