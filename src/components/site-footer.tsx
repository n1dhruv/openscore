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
              Global rankings for open-source contributors based on verified pull request evidence.
            </p>
          </div>

          <div>
            <h2 className="footer-col-title">Sections</h2>
            <nav className="footer-links" aria-label="Landing sections">
              <a className="footer-link" href="#top">Overview</a>
              <a className="footer-link" href="#scoring">Scoring formula</a>
              <a className="footer-link" href="#verify">Verification preview</a>
              <a className="footer-link" href="#leaders">Scoreboard leaders</a>
            </nav>
          </div>

          <div>
            <h2 className="footer-col-title">Specification</h2>
            <div className="footer-links">
              <span className="footer-link" style={{ color: "var(--muted)", cursor: "default" }}>Max 10.0 pts per PR</span>
              <span className="footer-link" style={{ color: "var(--muted)", cursor: "default" }}>All-time shared-tie rank</span>
              <span className="footer-link" style={{ color: "var(--muted)", cursor: "default" }}>Independent merger rule</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>MergeLeague · Landing preview</span>
          <span>Fixture scores and contributor profiles are illustrative</span>
        </div>
      </div>
    </footer>
  );
}
