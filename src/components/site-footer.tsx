import Link from "next/link";
import { MergeForkIcon } from "@/components/icons";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div style={{ display: "grid", gap: "0.75rem", alignContent: "start" }}>
            <Link href="/#top" className="site-brand" style={{ justifySelf: "start" }}>
              <span className="site-brand-mark" aria-hidden="true">
                <MergeForkIcon />
              </span>
              <span>
                <span className="text-white">Merge</span>
                <span className="text-green">League</span>
              </span>
            </Link>
            <p className="demo-note" style={{ maxWidth: "40ch", margin: 0 }}>
              Global competition for verified open-source contributions. Built on reproducible GitHub pull request evidence.
            </p>
          </div>

          <div>
            <h2 className="footer-col-title">Landing sections</h2>
            <nav className="footer-links" aria-label="Landing sections">
              <a className="footer-link" href="#top">Overview</a>
              <a className="footer-link" href="#how-it-works">Contributor flow</a>
              <a className="footer-link" href="#scoring">Scoring formula</a>
              <a className="footer-link" href="#integrity">Verification rules</a>
            </nav>
          </div>

          <div>
            <h2 className="footer-col-title">MVP specification</h2>
            <div className="footer-links">
              <span className="footer-link" style={{ color: "var(--muted)", cursor: "default" }}>Up to 10.0 pts per PR</span>
              <span className="footer-link" style={{ color: "var(--muted)", cursor: "default" }}>All-time tied ranking</span>
              <span className="footer-link" style={{ color: "var(--muted)", cursor: "default" }}>GitHub account ID binding</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>MergeLeague · Verified Open-Source Competition</span>
          <span>Zero mock profiles · Pure MVP specification</span>
        </div>
      </div>
    </footer>
  );
}
