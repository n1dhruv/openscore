import type { Metadata } from "next";
import Link from "next/link";
import { CheckShieldIcon, GitHubIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Sign in with GitHub",
  description: "Connect your GitHub account to bind your OpenScore contributor record and submit merged pull requests.",
};

/** GitHub authentication entry route awaiting server-side OAuth wiring. */
export default function SignInPage() {
  return (
    <section className="band-section" aria-labelledby="sign-in-heading">
      <div className="wrap" style={{ display: "grid", placeItems: "center" }}>
        <div className="surface-card" style={{ maxWidth: "36rem", width: "100%", padding: "clamp(1.75rem, 4vw, 2.75rem)" }}>
          <h1 id="sign-in-heading" className="section-title" style={{ fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)" }}>
            Sign in with <span className="text-green">GitHub</span>
          </h1>

          <p className="section-sub" style={{ marginTop: 0 }}>
            OpenScore identifies contributors by their stable GitHub account ID so username changes never split your record.
          </p>

          <p className="demo-note" style={{ margin: 0, display: "flex", alignItems: "flex-start", gap: "0.55rem", color: "var(--ink-soft)" }}>
            <CheckShieldIcon style={{ color: "var(--green)", flexShrink: 0, marginTop: "0.15rem" }} />
            <span>
              Server-side GitHub OAuth credentials are not configured in this frontend preview yet. Auth handlers and PR verification will connect here.
            </span>
          </p>

          <div className="hero-actions" style={{ marginTop: "0.5rem" }}>
            <button type="button" className="btn btn-primary btn-lg" disabled>
              <GitHubIcon />
              <span>GitHub OAuth coming next</span>
            </button>
            <Link className="btn btn-secondary btn-lg" href="/">
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
