import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowIcon } from "./authicons";
import { MakersFooter } from "./MoreFromMakers";

/**
 * Header and footer for the public pages (home, About, FAQ).
 * Menu links are always <Link>, never <a href="#...">: a plain jump link adds a browser
 * history entry Next.js doesn't know about, and the Back button then stops working.
 */
export default function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="lp">
      <header className="lp-nav">
        <Link href="/" className="lp-logo" aria-label="MyJoby home">
          <img src="/joby-leaf.svg" alt="" width={44} height={44} />
          <span>MyJoby</span>
        </Link>
        <nav className="lp-links" aria-label="Main">
          <Link href="/#how">How It Works</Link>
          <Link href="/#features">Features</Link>
          <Link href="/about">About</Link>
          <Link href="/faq">FAQ</Link>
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

      {children}

      <footer className="lp-foot">
        <span className="lp-foot-brand">
          <img src="/joby-leaf.svg" alt="" width={30} height={30} />
          MyJoby
        </span>
        <MakersFooter color="inherit" link="inherit" />
      </footer>
    </div>
  );
}

export function GetStarted() {
  return (
    <div className="lp-final">
      <Link href="/register" className="lp-btn lp-btn-lg">
        Get Started Free <ArrowIcon />
      </Link>
    </div>
  );
}
