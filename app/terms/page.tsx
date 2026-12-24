import LegalShell from "../components/LegalShell";

export const metadata = { title: "Terms | MyJoby" };

export default function TermsPage() {
  return (
    <LegalShell title="Terms" updated="December 22, 2026">
      <p>
        These are the plain-language terms for using MyJoby. They are a working draft, not legal advice.
      </p>

      <h2>What MyJoby is</h2>
      <p>
        MyJoby is a job-search helper. It finds job postings in the places you choose, shows how well they match your
        resume, and helps you prepare resumes and cover letters. You decide which jobs to pursue and you submit every
        application yourself.
      </p>

      <h2>Your responsibilities</h2>
      <ul>
        <li>Give accurate information. Tailored documents are built only from the resume you provide, so check them before you send them.</li>
        <li>Follow the rules of any employer or job board you apply through.</li>
        <li>Keep your sign-in details private.</li>
        <li>Your Groq and Apify accounts are yours. Their own terms, limits and any charges are between you and them.</li>
        <li>Don&apos;t try to break MyJoby, overload it, or get at other people&apos;s information.</li>
      </ul>

      <h2>Job listings</h2>
      <p>
        Listings come from third parties. MyJoby does not guarantee that a job is still open, that its pay, location or
        posted date are correct, or that you will hear back. Always confirm details on the employer&apos;s own page.
      </p>

      <h2>No guarantees</h2>
      <p>
        MyJoby is provided as is. Match scores and generated text are aids, not promises of a result. To the extent the law
        allows, MyJoby and its builders are not liable for losses from using it.
      </p>

      <h2>Changes</h2>
      <p>These terms may change as MyJoby grows. The date at the top shows when they were last updated.</p>

      <p>
        Questions? See the <a href="/contact">Contact page</a>. How your data is handled is explained on the{" "}
        <a href="/privacy">Privacy page</a>.
      </p>
    </LegalShell>
  );
}
