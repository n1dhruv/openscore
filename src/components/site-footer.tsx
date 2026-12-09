import Link from "next/link";
import { BrandLockup } from "@/components/brand-wordmark";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div style={{ display: "grid", gap: "0.75rem", alignContent: "start" }}>
            <Link href="/#top" className="site-brand" style={{ justifySelf: "start" }}>
              <BrandLockup />
            </Link>
            <p className="demo-note" style={{ maxWidth: "40ch", margin: 0 }}>
              Global competition for verified open-source contributions. Built on reproducible GitHub pull request evidence.
            </p>
          </div>

          <div>
            <h2 className="footer-col-title">Navigation</h2>
            <nav className="footer-links" aria-label="Footer navigation">
              <Link className="footer-link" href="/#top">Overview</Link>
              <Link className="footer-link" href="/#workflow">Contributor flow</Link>
              <Link className="footer-link" href="/how-it-works">How it works</Link>
              <Link className="footer-link" href="/how-it-works#scoring">Scoring formula</Link>
              <Link className="footer-link" href="/#integrity">Verification rules</Link>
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
          <span>OpenScore · Verified Open-Source Competition</span>
          <span>Zero mock profiles · Pure MVP specification</span>
        </div>
      </div>
    </footer>
  );
}
