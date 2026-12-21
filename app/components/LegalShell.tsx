import Link from "next/link";
import MoreFromMakers from "./MoreFromMakers";

/** Plain page frame for the Privacy, Terms and Contact pages. */
export default function LegalShell({
  title,
  updated,
  children,
}: {
  title: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="lg">
      <header className="lg-top">
        <Link href="/" className="lg-brand" aria-label="Joby home">
          <img src="/joby-leaf.svg" alt="" width={36} height={36} />
          <span>Joby</span>
        </Link>
        <Link href="/" className="lg-back">
          &larr; Back to home
        </Link>
      </header>
      <main className="lg-card">
        <h1>{title}</h1>
        {updated && <p className="lg-updated">Last updated {updated}</p>}
        {children}
      </main>
      <footer className="lg-foot">
        <nav aria-label="Legal">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/contact">Contact</Link>
        </nav>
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
