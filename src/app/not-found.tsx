import Link from "next/link";
import SiteLayout from "./(site)/layout";

export default function NotFound() {
  return (
    <SiteLayout>
      <div className="wrap account-section">
        <div className="account-card account-card-narrow">
          <span className="specimen-score tabular-nums">404</span>
          <h1 className="section-title">Page not found</h1>
          <p className="section-sub">
            The route you requested does not exist. Return to the overview or open the PR workspace.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary" href="/">Return home</Link>
            <Link className="btn btn-secondary" href="/app">Open workspace</Link>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
