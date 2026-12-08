import type { Metadata } from "next";
import Link from "next/link";
import { CheckShieldIcon } from "@/components/icons";
import { DemoSignIn } from "./sign-in-button";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <div className="page wrap">
      <header className="page-heading">
        <h1>Sign in</h1>
        <p>Start a local demo contributor session to test PR verification, profile edits, and live scoreboard ranking.</p>
      </header>

      <div className="split-grid">
        <div className="bezel-frame">
          <div className="bezel-frame-inner form-surface" style={{ border: 0 }}>
            <h2>Demo contributor access</h2>
            <p className="demo-note" style={{ margin: 0 }}>
              Local browser preview · Does not connect to GitHub OAuth or persist outside this device.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", paddingTop: "0.4rem" }}>
              <DemoSignIn />
              <Link className="btn btn-secondary btn-lg" href="/scoreboard">Browse scoreboard</Link>
            </div>
          </div>
        </div>

        <aside className="onyx-panel" style={{ padding: "1.5rem", display: "grid", gap: "0.9rem" }}>
          <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 640 }}>What you can preview</h2>
          <div className="guardrail-stack">
            <div className="guardrail-item">
              <h3>
                <CheckShieldIcon style={{ color: "var(--green)" }} />
                <span>End-to-end PR evaluation</span>
              </h3>
              <p>Test scored, pending retry recovery, duplicate detection, and ineligible self-merge checks.</p>
            </div>
            <div className="guardrail-item">
              <h3>
                <CheckShieldIcon style={{ color: "var(--green)" }} />
                <span>Live rank calculation</span>
              </h3>
              <p>Scored demo PRs immediately update your standing on the global scoreboard and public profile.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
