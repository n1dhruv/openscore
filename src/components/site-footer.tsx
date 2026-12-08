import Link from "next/link";
import { MergeForkIcon } from "@/components/icons";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div style={{ display: "grid", gap: "0.75rem", alignContent: "start" }}>
            <Link href="/" className="site-brand" style={{ justifySelf: "start" }}>
              <span className="site-brand-mark" aria-hidden="true">
                <MergeForkIcon />
              </span>
              <span>MergeLeague</span>
            </Link>
            <p className="demo-note" style={{ maxWidth: "40ch", margin: 0 }}>
              Verified open-source pull request scoring and all-time global contributor rankings.
            </p>
          </div>

          <div>
            <h2 className="footer-col-title">Arena</h2>
            <nav className="footer-links" aria-label="Arena links">
              <Link className="footer-link" href="/scoreboard">Global scoreboard</Link>
              <Link className="footer-link" href="/scoring">How scoring works</Link>
              <Link className="footer-link" href="/submit">Submit a PR</Link>
            </nav>
          </div>

          <div>
            <h2 className="footer-col-title">Contributor</h2>
            <nav className="footer-links" aria-label="Contributor workspace links">
              <Link className="footer-link" href="/dashboard">My workspace</Link>
              <Link className="footer-link" href="/sign-in">Sign in with GitHub</Link>
              <Link className="footer-link" href="/contributors/demo-contributor">Demo profile</Link>
            </nav>
          </div>
        </div>

        <div className="footer-bottom">
          <span>MergeLeague MVP preview · Up to 10.0 pts per eligible PR</span>
          <span>Local browser session · Fixture profiles illustrative</span>
        </div>
      </div>
    </footer>
  );
}
