import LegalShell from "../components/LegalShell";

export const metadata = { title: "Contact | MyJoby" };

export default function ContactPage() {
  return (
    <LegalShell title="Contact">
      <p>MyJoby is built by ZeroTouchAI.</p>

      <h2>Report a problem or ask for a change</h2>
      <p>
        Open an issue on GitHub:{" "}
        <a href="https://github.com/ZeroTouchAI/MyJoby/issues" target="_blank" rel="noreferrer">
          github.com/ZeroTouchAI/MyJoby/issues
        </a>
        . Please do not include passwords or personal details in a public issue.
      </p>

      <h2>Found a security problem?</h2>
      <p>
        Please don&apos;t post the details in public. Open an issue on GitHub that only says you found a security
        problem, and we&apos;ll arrange a private way to share it.
      </p>

      <h2>Delete your account</h2>
      <p>
        Open your Profile page in MyJoby and choose <b>Delete my account</b> at the bottom. Everything stored with it is
        removed right away.
      </p>

      <p>
        More about the product is on <a href="https://zerotouchai.com" target="_blank" rel="noreferrer">ZeroTouchAI.com</a>.
      </p>
    </LegalShell>
  );
}
