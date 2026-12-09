import type { Metadata } from "next";
import Link from "next/link";
import { HeroSimulator } from "@/components/hero-simulator";
import { PullRequestIcon } from "@/components/icons";
import { ScoringExplorer } from "@/components/scoring-explorer";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "Test the OpenScore 10-point pull request scoring simulator and inspect the six verification signals and eligibility boundaries.",
};

/** Dedicated How it works route hosting the interactive score simulator and scoring formula breakdown. */
export default function HowItWorksPage() {
  return (
    <>
      <section className="hero-section" aria-labelledby="how-it-works-title">
        <div className="wrap hero-grid">
          <div className="hero-copy-col">
            <span className="status-chip status-chip-scored">
              How it works · Scoring engine
            </span>

            <h1 id="how-it-works-title" className="hero-headline" style={{ maxWidth: "16ch" }}>
              See how every <span className="text-green">PR score</span> is earned.
            </h1>

            <p className="hero-lead">
              Every submitted GitHub pull request URL is verified server-side across six deterministic signals up to{" "}
              <strong className="text-green tabular-nums">10.0 points</strong>. Toggle the eligibility gates and evidence weights to preview the breakdown.
            </p>

            <div className="hero-actions">
              <a className="btn btn-primary btn-lg" href="#scoring">
                <PullRequestIcon />
                <span>Scoring breakdown</span>
              </a>
              <Link className="btn btn-secondary btn-lg" href="/">
                Back to home
              </Link>
            </div>

            <dl className="hero-specs">
              <div className="hero-spec-cell">
                <dt>Base gate</dt>
                <dd className="tabular-nums text-green">4.0 PTS</dd>
              </div>
              <div className="hero-spec-cell">
                <dt>Evidence bonuses</dt>
                <dd className="tabular-nums">Up to 6.0</dd>
              </div>
              <div className="hero-spec-cell">
                <dt>Formula cap</dt>
                <dd className="text-green tabular-nums">10.0 PTS</dd>
              </div>
            </dl>
          </div>

          <HeroSimulator />
        </div>
      </section>

      <ScoringExplorer />
    </>
  );
}
