import LegalShell from "../components/LegalShell";

export const metadata = { title: "Privacy | MyJoby" };

export default function PrivacyPage() {
  return (
    <LegalShell title="Privacy" updated="December 22, 2026">
      <p>
        This page explains in plain language what MyJoby stores about you and why. It is a working summary written by the
        people who build MyJoby, not legal advice.
      </p>

      <h2>What MyJoby stores</h2>
      <ul>
        <li>Your email address and, if you use one, a hashed (not readable) password. If you sign in with Google, MyJoby gets your email address from Google and nothing else from your account.</li>
        <li>Your Groq key and Apify token, if you add them. They are encrypted, and MyJoby only ever shows you the last 4 characters.</li>
        <li>Details you enter: name, address, city, phone number and LinkedIn ID.</li>
        <li>The text of the resume you upload, and the roles, skills and certifications MyJoby reads from it.</li>
        <li>Your saved searches: job titles, country, areas, extra keywords, companies and feeds.</li>
        <li>Answers to common application questions that you choose to save, such as expected salary or work authorization. You can clear any answer at any time.</li>
        <li>Jobs MyJoby finds for you, and what you do with them: interested, passed, applied, interview, offer or removed.</li>
        <li>Resumes, cover letters and interview prep are made when you ask for them and sent to your browser. MyJoby keeps a check of what each document was based on.</li>
        <li>For a short time, a scrambled form of your email and internet address, to slow down password guessing.</li>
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
          Groq, an AI service, receives your resume and the job text when MyJoby reads your resume, writes a document or
          prepares you for an interview. This runs through your own Groq account.
        </li>
        <li>
          Job listings come from company career pages (Greenhouse, Lever, Ashby) and, if you add an Apify token, from
          Indeed and LinkedIn through your own Apify account. Only your search words and places are sent, never your
          resume or contact details.
        </li>
        <li>Company logos load from other websites, so those sites can see that your browser asked for a picture.</li>
      </ul>

      <h2>What MyJoby does not do</h2>
      <ul>
        <li>It does not sell your data and it does not show ads.</li>
        <li>It does not apply to jobs for you or contact employers on your behalf.</li>
      </ul>

      <h2>Cookies and your device</h2>
      <p>
        MyJoby uses a sign-in cookie to keep you logged in. Your light or dark mode choice is saved in your browser only.
      </p>

      <h2>Your choices</h2>
      <p>
        You can change your profile, resume, keys and searches at any time. To delete your account and everything stored
        with it, use <b>Delete my account</b> at the bottom of your Profile page. It happens right away and can&apos;t be
        undone. Questions? See the <a href="/contact">Contact page</a>.
      </p>
    </LegalShell>
  );
}
