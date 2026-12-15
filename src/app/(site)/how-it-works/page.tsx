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
            <h1 id="how-it-works-title" className="hero-headline">
              See how every PR score is earned
            </h1>

            <p className="hero-lead">
              Test the six server-verified signals and eligibility gates up to 10.0 points.
            </p>

            <div className="hero-actions">
              <Link className="btn btn-primary btn-lg" href="/app">
                <PullRequestIcon />
                <span>Score a real PR</span>
              </Link>
              <a className="btn btn-secondary btn-lg" href="#scoring">
                Scoring formula
              </a>
            </div>

            <dl className="hero-specs">
              <div className="hero-spec-cell">
                <dt>Base gate</dt>
                <dd className="tabular-nums text-green">4.0 pts</dd>
              </div>
              <div className="hero-spec-cell">
                <dt>Evidence bonuses</dt>
                <dd className="tabular-nums">Up to 6.0</dd>
              </div>
              <div className="hero-spec-cell">
                <dt>Formula cap</dt>
                <dd className="text-green tabular-nums">10.0 pts</dd>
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
