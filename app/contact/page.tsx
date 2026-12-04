import LegalShell from "../components/LegalShell";

export const metadata = { title: "Contact | Joby" };

export default function ContactPage() {
  return (
    <LegalShell title="Contact">
      <p>Joby is built by ZeroTouchAI.</p>

      <h2>Report a problem or ask for a change</h2>
      <p>
        Open an issue on GitHub:{" "}
        <a href="https://github.com/ZeroTouchAI/job-application-system/issues" target="_blank" rel="noreferrer">
          github.com/ZeroTouchAI/job-application-system/issues
        </a>
        . Please do not include passwords or personal details in a public issue.
      </p>

      <h2>Account and data requests</h2>
      <p>
        To ask for your account and data to be deleted, open an issue titled &ldquo;Account deletion request&rdquo; and
        leave out anything personal other than the email you signed up with. A private email address will be added
        here.
      </p>

      <p>
        More about the product is on <a href="https://zerotouchai.com" target="_blank" rel="noreferrer">ZeroTouchAI.com</a>.
      </p>
    </LegalShell>
  );
}
